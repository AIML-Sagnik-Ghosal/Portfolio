const BASE_URL = import.meta.env.BASE_URL || '/';

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'did', 'do', 'does',
  'for', 'from', 'how', 'i', 'in', 'into', 'is', 'it', 'me', 'my', 'of', 'on',
  'or', 'tell', 'that', 'the', 'their', 'this', 'to', 'used', 'using', 'was',
  'what', 'which', 'who', 'why', 'with', 'you', 'your', 'about', 'explain',
]);

const PROJECT_ALIASES = {
  'Resume-Tailor-AI': ['resume', 'tailor', 'rag', 'ats', 'chroma', 'qwen', 'docx', 'judge'],
  'NeuralNetVsNegaMax-Webapp': ['chess', 'negamax', 'neural', 'stockfish', 'alphabeta', 'keras'],
  KBC_GAME: ['kbc', 'quiz', 'trivia', 'lifeline', 'crorepati'],
  Upskill_Vision: ['upskill', 'infosys', 'springboard', 'course', 'mfa', 'learning'],
  YouTube_Query_Automation: ['youtube', 'playlist', 'selenium', 'csv', 'scraper'],
};

let manifestCache = null;
const projectCache = new Map();

export function tokenize(text) {
  if (!text) return [];
  const expanded = String(text)
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_\-./:\\]+/g, ' ')
    .toLowerCase();
  return expanded
    .split(/[^a-z0-9]+/)
    .filter((tok) => tok.length > 1 && !STOPWORDS.has(tok));
}

export async function fetchRagManifest() {
  if (manifestCache) return manifestCache;
  const res = await fetch(`${BASE_URL}rag/manifest.json`);
  if (!res.ok) {
    throw new Error(`Failed to load GraphRAG manifest (${res.status})`);
  }
  const data = await res.json();
  manifestCache = data.projects || [];
  return manifestCache;
}

export async function loadProjectGraph(projectId) {
  if (projectCache.has(projectId)) return projectCache.get(projectId);

  const encoded = encodeURIComponent(projectId);
  const [chunksRes, graphRes] = await Promise.all([
    fetch(`${BASE_URL}rag/${encoded}/chunks.json`),
    fetch(`${BASE_URL}rag/${encoded}/graph.json`),
  ]);

  if (!chunksRes.ok || !graphRes.ok) {
    throw new Error(`Failed to load GraphRAG assets for ${projectId}`);
  }

  const [chunks, graph] = await Promise.all([chunksRes.json(), graphRes.json()]);
  const nodes = graph.nodes || [];
  const edges = graph.edges || [];

  const chunkById = new Map();
  const docFreq = new Map();

  for (const chunk of chunks) {
    const tokens = tokenize(`${chunk.file} ${chunk.text}`);
    const unique = new Set(tokens);
    for (const tok of unique) {
      docFreq.set(tok, (docFreq.get(tok) || 0) + 1);
    }
    chunkById.set(chunk.id, { ...chunk, tokens });
  }

  const nodeById = new Map();
  const outEdges = new Map();
  const inEdges = new Map();

  for (const node of nodes) {
    const searchTokens = tokenize(`${node.name || ''} ${node.description || ''} ${node.type || ''}`);
    nodeById.set(node.id, { ...node, searchTokens });
  }

  for (const edge of edges) {
    if (!outEdges.has(edge.source)) outEdges.set(edge.source, []);
    outEdges.get(edge.source).push(edge);
    if (!inEdges.has(edge.target)) inEdges.set(edge.target, []);
    inEdges.get(edge.target).push(edge);
  }

  const bundle = {
    projectId,
    chunks,
    nodes,
    edges,
    chunkById,
    nodeById,
    outEdges,
    inEdges,
    docFreq,
    avgChunkLen: chunks.length
      ? chunks.reduce((acc, c) => acc + (c.text?.length || 0), 0) / chunks.length
      : 400,
  };

  projectCache.set(projectId, bundle);
  return bundle;
}

function scoreTokens(queryTokens, targetTokens, docFreq, totalDocs) {
  if (!queryTokens.length || !targetTokens.length) return 0;
  const counts = new Map();
  for (const t of targetTokens) {
    counts.set(t, (counts.get(t) || 0) + 1);
  }
  let score = 0;
  const norm = Math.sqrt(targetTokens.length) || 1;
  for (const qt of queryTokens) {
    const tf = counts.get(qt) || 0;
    if (tf > 0) {
      const df = docFreq.get(qt) || 1;
      const idf = Math.log(1 + (totalDocs + 1) / (df + 0.5));
      score += (1 + Math.log(tf)) * idf;
    } else {
      for (const [tt, count] of counts.entries()) {
        if (tt.includes(qt) || (tt.length >= 4 && qt.includes(tt))) {
          score += 0.45 * Math.min(count, 2);
          break;
        }
      }
    }
  }
  return score / Math.max(1, Math.log2(norm + 2));
}

export async function retrieveGraphContext(query, scope = 'all', topK = 5) {
  const manifest = await fetchRagManifest();
  const targetIds =
    scope === 'all' ? manifest.map((p) => p.id) : manifest.filter((p) => p.id === scope).map((p) => p.id);

  const bundles = await Promise.all(targetIds.map((id) => loadProjectGraph(id)));
  const queryTokens = tokenize(query);
  const lowerQuery = query.toLowerCase();

  const repoBoosts = new Map();
  for (const bundle of bundles) {
    let boost = 1;
    if (lowerQuery.includes(bundle.projectId.toLowerCase())) {
      boost = 1.65;
    } else {
      const aliases = PROJECT_ALIASES[bundle.projectId] || [];
      const hits = aliases.filter((a) => lowerQuery.includes(a)).length;
      if (hits > 0) boost = 1 + Math.min(0.55, hits * 0.22);
    }
    repoBoosts.set(bundle.projectId, boost);
  }

  const pooledDocFreq = new Map();
  let pooledTotalDocs = 0;
  for (const bundle of bundles) {
    pooledTotalDocs += bundle.chunks.length;
    for (const [tok, count] of bundle.docFreq.entries()) {
      pooledDocFreq.set(tok, (pooledDocFreq.get(tok) || 0) + count);
    }
  }
  pooledTotalDocs = Math.max(1, pooledTotalDocs);

  const chunkScores = new Map();
  const matchedEntities = [];
  const relationList = [];
  const seenRelations = new Set();

  const EDGE_PRIORITY = { DEFINES: 3, IMPORTS: 2, CONTAINS: 1 };

  for (const bundle of bundles) {
    const boost = repoBoosts.get(bundle.projectId) || 1;

    // 1. Score direct chunks via pooled cross-repo IDF
    for (const [id, chunkObj] of bundle.chunkById.entries()) {
      const rawScore = scoreTokens(queryTokens, chunkObj.tokens, pooledDocFreq, pooledTotalDocs) * boost;
      if (rawScore > 0) {
        chunkScores.set(id, {
          chunk: chunkObj,
          score: rawScore,
          viaGraph: false,
        });
      }
    }

    // 2. Score graph nodes (entities) & expand 1-hop graph edges (prioritize symbols/files over repo root)
    const nodeHits = [];
    for (const node of bundle.nodeById.values()) {
      const typeWeight = node.type === 'REPO' ? 0.35 : node.type === 'FILE' ? 1.15 : 1.3;
      const s = scoreTokens(queryTokens, node.searchTokens, pooledDocFreq, pooledTotalDocs) * boost * typeWeight;
      if (s > 0) nodeHits.push({ node, score: s });
    }
    nodeHits.sort((a, b) => b.score - a.score);

    for (const { node, score: nodeScore } of nodeHits.slice(0, 6)) {
      matchedEntities.push({
        repo: bundle.projectId,
        name: node.name || node.id,
        type: node.type || 'ENTITY',
        description: node.description || '',
        score: nodeScore,
      });

      // Boost chunks attached directly to the matched entity
      for (const cid of node.chunks || []) {
        const chunkObj = bundle.chunkById.get(cid);
        if (!chunkObj) continue;
        const existing = chunkScores.get(cid);
        const hopBonus = nodeScore * 0.65;
        if (existing) {
          existing.score += hopBonus;
          existing.viaGraph = true;
        } else {
          chunkScores.set(cid, { chunk: chunkObj, score: hopBonus, viaGraph: true });
        }
      }

      // Skip fanning out all repo files from REPO root; expand FILE/SYM/MOD 1-hop edges
      if (node.type === 'REPO') continue;

      const neighbors = [
        ...(bundle.outEdges.get(node.id) || []),
        ...(bundle.inEdges.get(node.id) || []),
      ].sort((a, b) => (EDGE_PRIORITY[b.relation] || 0) - (EDGE_PRIORITY[a.relation] || 0));

      for (const edge of neighbors.slice(0, 10)) {
        const srcNode = bundle.nodeById.get(edge.source);
        const tgtNode = bundle.nodeById.get(edge.target);
        const srcLabel = srcNode?.name || edge.source;
        const tgtLabel = tgtNode?.name || edge.target;
        const relKey = `${bundle.projectId}:${srcLabel}:${edge.relation}:${tgtLabel}`;
        const relWeight = edge.relation === 'DEFINES' ? 1.4 : edge.relation === 'IMPORTS' ? 1.2 : 0.7;

        if (!seenRelations.has(relKey)) {
          seenRelations.add(relKey);
          relationList.push({
            repo: bundle.projectId,
            source: srcLabel,
            relation: edge.relation,
            target: tgtLabel,
            score: nodeScore * relWeight,
          });
        }

        const neighborNode = edge.source === node.id ? tgtNode : srcNode;
        for (const cid of neighborNode?.chunks || []) {
          const chunkObj = bundle.chunkById.get(cid);
          if (!chunkObj) continue;
          const existing = chunkScores.get(cid);
          const hopBonus = nodeScore * 0.3;
          if (existing) {
            existing.score += hopBonus;
            existing.viaGraph = true;
          } else {
            chunkScores.set(cid, { chunk: chunkObj, score: hopBonus, viaGraph: true });
          }
        }
      }
    }
  }

  // Fallback if query is very broad (e.g., "summarize this repo"): take README/entry chunks
  if (chunkScores.size === 0 && bundles.length > 0) {
    for (const bundle of bundles.slice(0, 3)) {
      const readme = bundle.chunks.find((c) => c.file.toLowerCase().includes('readme')) || bundle.chunks[0];
      if (readme) {
        chunkScores.set(readme.id, { chunk: readme, score: 0.5, viaGraph: false });
      }
    }
  }

  const rankedChunks = Array.from(chunkScores.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, topK)
    .map(({ chunk, score, viaGraph }) => ({
      id: chunk.id,
      repo: chunk.repo,
      file: chunk.file,
      text: chunk.text,
      score: Number(score.toFixed(2)),
      viaGraph,
    }));

  matchedEntities.sort((a, b) => b.score - a.score);
  relationList.sort((a, b) => b.score - a.score);

  const uniqueSources = [];
  const seenSource = new Set();
  for (const c of rankedChunks) {
    const k = `${c.repo}/${c.file}`;
    if (!seenSource.has(k)) {
      seenSource.add(k);
      uniqueSources.push({ repo: c.repo, file: c.file });
    }
  }

  return {
    chunks: rankedChunks,
    entities: matchedEntities.slice(0, 6),
    relations: relationList.slice(0, 8),
    sources: uniqueSources,
  };
}

function cleanSnippet(text, maxLen = 340) {
  const normalized = String(text || '')
    .replace(/[┌┐└┘│─▶▼◀┬┴┼]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen).trim()}...`;
}

export function formatExtractiveAnswer(query, retrieval) {
  const { chunks, entities, relations, sources } = retrieval;
  if (!chunks.length && !entities.length) {
    return `I couldn't find matching GraphRAG nodes or code chunks for "${query}". Try asking about a module, file, or technology (e.g., Resume Tailor AI, NegaMax chess, KBC lifelines, or Selenium scraping).`;
  }

  const parts = [];

  if (entities.length > 0) {
    const described = entities.filter((e) => e.description).slice(0, 3);
    if (described.length > 0) {
      parts.push(
        `Matched Graph Entities:\n${described
          .map((e) => `• ${e.repo} / ${e.name} (${e.type}): ${cleanSnippet(e.description, 180)}`)
          .join('\n')}`
      );
    }
  }

  if (relations.length > 0) {
    parts.push(
      `Graph Connections:\n${relations
        .slice(0, 5)
        .map((r) => `• [${r.repo}] ${r.source} —${r.relation}→ ${r.target}`)
        .join('\n')}`
    );
  }

  if (chunks.length > 0) {
    parts.push(
      `Top Retrieved Context:\n${chunks
        .slice(0, 3)
        .map((c) => `• [${c.repo} / ${c.file}${c.viaGraph ? ' · graph-linked' : ''}] ${cleanSnippet(c.text, 280)}`)
        .join('\n\n')}`
    );
  }

  if (sources.length > 0) {
    parts.push(`Sources: ${sources.map((s) => `${s.repo}/${s.file}`).join(', ')}`);
  }

  return parts.join('\n\n');
}

export function buildLlmMessages(query, retrieval, recentMessages = []) {
  const relationText = retrieval.relations
    .slice(0, 6)
    .map((r) => `[${r.repo}] ${r.source} --${r.relation}--> ${r.target}`)
    .join('\n');

  let contextBudget = 2400;
  const chunkTextParts = [];
  for (const c of retrieval.chunks.slice(0, 5)) {
    const snippet = c.text.slice(0, 650);
    const block = `### ${c.repo} / ${c.file}\n${snippet}`;
    if (contextBudget - block.length < 0 && chunkTextParts.length > 0) break;
    chunkTextParts.push(block);
    contextBudget -= block.length;
  }

  const systemPrompt = [
    "You are Sagnik Ghosal's Portfolio GraphRAG Assistant.",
    'Answer concisely and accurately using ONLY the provided GraphRAG relationships and repository chunks.',
    'Cite exact repo and file names (e.g. Resume-Tailor-AI/judge.py). If the context does not contain the answer, say so clearly.',
  ].join(' ');

  const userContent = [
    relationText ? `Graph Relationships:\n${relationText}` : '',
    chunkTextParts.length ? `Retrieved Code & Docs:\n${chunkTextParts.join('\n\n')}` : '',
    `Question: ${query}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const prior = recentMessages
    .slice(-4)
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 450) }));

  return [{ role: 'system', content: systemPrompt }, ...prior, { role: 'user', content: userContent }];
}
