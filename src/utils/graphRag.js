const BASE_URL = import.meta.env.BASE_URL || '/';

const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'can', 'did', 'do', 'does',
  'for', 'from', 'how', 'i', 'in', 'into', 'is', 'it', 'me', 'my', 'of', 'on',
  'or', 'project', 'projects', 'repo', 'repos', 'repository', 'tell', 'that',
  'the', 'their', 'this', 'to', 'used', 'using', 'was', 'what', 'which', 'who',
  'why', 'with', 'you', 'your', 'about', 'explain', 'app',
]);

const TECH_INTENT_WORDS = new Set([
  'technology', 'technologies', 'tech', 'stack', 'library', 'libraries',
  'framework', 'frameworks', 'tool', 'tools', 'dependency', 'dependencies',
  'package', 'packages', 'model', 'models', 'algorithm', 'algorithms',
  'architecture', 'overview',
]);

const PROJECT_MATCHERS = {
  'Resume-Tailor-AI': {
    phrases: ['resume tailor', 'resume ai', 'tailor ai', 'resume-tailor-ai'],
    keywords: ['resume', 'tailor', 'ats', 'chroma', 'chromadb', 'qwen', 'docx', 'langchain'],
  },
  'NeuralNetVsNegaMax-Webapp': {
    phrases: ['ai vs ml', 'ai vs. ml', 'vs ml', 'neuralnet vs negamax', 'neural net vs negamax', 'chess bot'],
    keywords: ['chess', 'negamax', 'neuralnet', 'stockfish', 'alphabeta', 'keras', 'tensorflow'],
  },
  KBC_GAME: {
    phrases: ['kbc game', 'kbc quiz', 'kaun banega crorepati'],
    keywords: ['kbc', 'quiz', 'trivia', 'lifeline', 'lifelines', 'crorepati'],
  },
  Upskill_Vision: {
    phrases: ['upskill vision', 'infosys springboard'],
    keywords: ['upskill', 'infosys', 'springboard', 'course', 'mfa'],
  },
  YouTube_Query_Automation: {
    phrases: ['youtube query', 'youtube automation'],
    keywords: ['youtube', 'playlist', 'selenium'],
  },
};

const FIXTURE_FILES = new Set([
  'sample_resume.md',
  'parsed_resume_total.json',
  'judge_selection.json',
  'sample_jd_analysis.json',
]);

const STDLIB_MODULES = new Set([
  '__future__', 'argparse', 'collections', 'dataclasses', 'hashlib', 'io',
  'json', 'os', 'pathlib', 're', 'statistics', 'subprocess', 'sys',
  'tempfile', 'textwrap', 'time', 'traceback', 'typing', 'unicodedata',
]);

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

function detectRepoMatches(query, manifest) {
  const lower = query.toLowerCase().replace(/[^a-z0-9.\-_\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const words = new Set(tokenize(query));
  const scores = new Map();

  for (const { id } of manifest) {
    const matcher = PROJECT_MATCHERS[id];
    let score = 0;

    if (lower.includes(id.toLowerCase())) {
      score += 10;
    }
    if (matcher) {
      for (const phrase of matcher.phrases) {
        if (lower.includes(phrase)) score += 6;
      }
      for (const kw of matcher.keywords) {
        if (words.has(kw) || lower.includes(kw)) score += 2.5;
      }
    }
    if (score > 0) scores.set(id, score);
  }
  return scores;
}

export async function retrieveGraphContext(query, scope = 'all', topK = 5) {
  const manifest = await fetchRagManifest();
  let targetIds =
    scope === 'all' ? manifest.map((p) => p.id) : manifest.filter((p) => p.id === scope).map((p) => p.id);

  const repoScores = detectRepoMatches(query, manifest);
  if (scope === 'all' && repoScores.size > 0) {
    const maxScore = Math.max(...repoScores.values());
    // Route strongly to matched project(s) so large unrelated repos do not drown out smaller ones
    if (maxScore >= 2.5) {
      const routed = targetIds.filter((id) => (repoScores.get(id) || 0) >= maxScore * 0.5);
      if (routed.length > 0) {
        targetIds = routed;
      }
    }
  }

  const bundles = await Promise.all(targetIds.map((id) => loadProjectGraph(id)));
  const queryTokens = tokenize(query);
  const rawWords = query.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const isTechIntent = rawWords.some((w) => TECH_INTENT_WORDS.has(w));

  const repoBoosts = new Map();
  for (const bundle of bundles) {
    const matchScore = repoScores.get(bundle.projectId) || 0;
    repoBoosts.set(bundle.projectId, 1 + Math.min(1.5, matchScore * 0.2));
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

    // 1. Score direct chunks via pooled cross-repo IDF + doc/fixture weighting
    for (const [id, chunkObj] of bundle.chunkById.entries()) {
      const fileLower = (chunkObj.file || '').toLowerCase();
      let fileWeight = 1;
      let intentBonus = 0;
      if (FIXTURE_FILES.has(fileLower)) {
        fileWeight = 0.25;
      } else if (isTechIntent && (fileLower === 'readme.md' || fileLower === 'requirements.txt')) {
        const lowerText = (chunkObj.text || '').toLowerCase();
        const isDependenciesTable =
          lowerText.includes('package | purpose') || lowerText.includes('### dependencies');
        const hasTechDetails =
          isDependenciesTable ||
          lowerText.includes('tech stack') ||
          lowerText.includes('dependencies') ||
          lowerText.includes('model recommendations') ||
          lowerText.includes('bge-small') ||
          lowerText.includes('tensorflow') ||
          lowerText.includes('langchain') ||
          lowerText.includes('chromadb') ||
          lowerText.includes('requirements.txt');
        const isSetupOnly =
          (lowerText.includes('git clone') || lowerText.includes('quick start')) && !hasTechDetails;

        if (fileLower === 'requirements.txt') {
          fileWeight = 2.8;
          intentBonus = 32 * boost;
        } else if (isDependenciesTable) {
          fileWeight = 4.0;
          intentBonus = 60 * boost;
        } else if (hasTechDetails) {
          fileWeight = 3.5;
          intentBonus = 40 * boost;
        } else if (isSetupOnly) {
          fileWeight = 0.6;
        } else {
          fileWeight = 1.8;
          intentBonus = 10 * boost;
        }
      }

      const rawScore =
        scoreTokens(queryTokens, chunkObj.tokens, pooledDocFreq, pooledTotalDocs) * boost * fileWeight +
        intentBonus;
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
      const nodeNameLower = (node.name || '').toLowerCase();
      if (FIXTURE_FILES.has(nodeNameLower)) continue;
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
        if (!chunkObj || FIXTURE_FILES.has((chunkObj.file || '').toLowerCase())) continue;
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
          if (!chunkObj || FIXTURE_FILES.has((chunkObj.file || '').toLowerCase())) continue;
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

  const importedModules = [];
  const seenMods = new Set();
  for (const bundle of bundles) {
    for (const node of bundle.nodeById.values()) {
      if (node.type === 'MODULE' && node.name && !STDLIB_MODULES.has(node.name)) {
        const modKey = `${bundle.projectId}:${node.name}`;
        if (!seenMods.has(modKey)) {
          seenMods.add(modKey);
          importedModules.push({ repo: bundle.projectId, name: node.name });
        }
      }
    }
  }

  return {
    chunks: rankedChunks,
    entities: matchedEntities.slice(0, 6),
    relations: relationList.slice(0, 8),
    sources: uniqueSources,
    importedModules,
    isTechIntent,
  };
}

function cleanSnippet(text, maxLen = 460) {
  let normalized = String(text || '')
    .replace(/[┌┐└┘│─▶▼◀┬┴┼`]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Trim broken leading fragment from overlapping chunk boundaries (e.g. "mple Data", "thon-chess")
  if (/^[a-z]{1,8}[- ]/.test(normalized)) {
    const firstBreak = normalized.search(/[.!?]\s+|\s+#+\s+|\s+-\s+/);
    if (firstBreak > 0 && firstBreak < 90) {
      normalized = normalized.slice(firstBreak + 1).trim();
    }
  }

  if (normalized.length <= maxLen) return normalized;
  return `${normalized.slice(0, maxLen).trim()}...`;
}

function extractTechDetails(chunks, importedModules) {
  const highlights = [];
  const seen = new Set();

  for (const c of chunks) {
    const lines = String(c.text || '').split('\n');
    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line || line.startsWith('---') || line.startsWith('```') || /^[|:\-\s]+$/.test(line)) continue;

      // Markdown table rows like `| `langchain`, `chromadb` | RAG framework |`
      if (
        line.startsWith('|') &&
        !/^(?:\|\s*)?(?:package|feature|model|variable|endpoint)\s*\|/i.test(line)
      ) {
        const cols = line
          .split('|')
          .map((s) => s.replace(/[`*]/g, '').trim())
          .filter(Boolean);
        if (cols.length >= 2 && cols[0].length < 90) {
          const entry = `${cols[0]} — ${cols[1]}`;
          if (!seen.has(entry)) {
            seen.add(entry);
            highlights.push(`[${c.repo}] ${entry}`);
          }
        }
      } else if (
        /^(?:[-*]\s+)?(?:\*\*)?(?:Tech Stack|AI \/ ML|ML \/ AI|Backend|Frontend|- \[)/i.test(
          line
        ) ||
        /\b(?:Qwen2\.5|LangChain|ChromaDB|FAISS|TensorFlow|Keras|PyTorch|Stockfish|NegaMax|BGE|bge-small|python-chess|Selenium|Flask|Streamlit|Pydantic)\b/i.test(
          line
        )
      ) {
        const clean = line.replace(/^[-*]\s+/, '').replace(/[*`]/g, '').trim();
        if (
          clean.length > 18 &&
          clean.length < 220 &&
          !/^[a-z]{1,8}[-,]/.test(clean) &&
          !clean.startsWith('git ') &&
          !seen.has(clean)
        ) {
          seen.add(clean);
          highlights.push(`[${c.repo}] ${clean}`);
        }
      }
    }
  }

  if (importedModules?.length > 0) {
    const byRepo = new Map();
    for (const m of importedModules) {
      if (!byRepo.has(m.repo)) byRepo.set(m.repo, []);
      byRepo.get(m.repo).push(m.name);
    }
    for (const [repo, mods] of byRepo.entries()) {
      highlights.unshift(`[${repo}] Imported Python/UI Modules (from Graph): ${mods.join(', ')}`);
    }
  }

  return highlights.slice(0, 10);
}

export function formatExtractiveAnswer(query, retrieval) {
  const { chunks, entities, relations, sources, importedModules, isTechIntent } = retrieval;
  if (!chunks.length && !entities.length) {
    return `I couldn't find a direct match for "${query}" in my 5 indexed project repos. Try asking me about Resume-Tailor-AI, my AI vs. ML Chess Bot, KBC_GAME, Upskill_Vision, or YouTube_Query_Automation!`;
  }

  const parts = [];
  const primaryRepo = sources[0]?.repo || entities[0]?.repo || '';

  if (isTechIntent) {
    const techPoints = extractTechDetails(chunks, importedModules);
    if (techPoints.length > 0) {
      parts.push(
        `${primaryRepo ? `In my ${primaryRepo} project, here's the stack and architecture I used:` : "Here's the tech stack I used:"}\n${techPoints
          .map((t) => `• ${t}`)
          .join('\n')}`
      );
    }
  }

  if (entities.length > 0) {
    const described = entities
      .filter((e) => e.description && !e.description.startsWith('File '))
      .slice(0, 4);
    if (described.length > 0) {
      parts.push(
        `Key parts of my implementation:\n${described
          .map((e) => `• ${e.repo} / ${e.name} (${e.type}): ${cleanSnippet(e.description, 220)}`)
          .join('\n')}`
      );
    }
  }

  if (relations.length > 0) {
    parts.push(
      `How the modules connect in my repo:\n${relations
        .slice(0, 5)
        .map((r) => `• [${r.repo}] ${r.source} —${r.relation}→ ${r.target}`)
        .join('\n')}`
    );
  }

  if (chunks.length > 0 && (!isTechIntent || parts.length === 0)) {
    parts.push(
      `Here is what I implemented in my code & docs:\n${chunks
        .slice(0, 3)
        .map((c) => `• [${c.repo} / ${c.file}${c.viaGraph ? ' · graph-linked' : ''}] ${cleanSnippet(c.text, 340)}`)
        .join('\n\n')}`
    );
  } else if (chunks.length > 0 && isTechIntent) {
    const summaryChunk = chunks.find((c) => c.file.toLowerCase() === 'readme.md') || chunks[0];
    parts.push(
      `From my ${summaryChunk.repo} README (${summaryChunk.file}):\n${cleanSnippet(summaryChunk.text, 420)}`
    );
  }

  if (sources.length > 0) {
    parts.push(`Sources from my repos: ${sources.map((s) => `${s.repo}/${s.file}`).join(', ')}`);
  }

  return parts.join('\n\n');
}

export function buildLlmMessages(query, retrieval, recentMessages = []) {
  const relationText = retrieval.relations
    .slice(0, 6)
    .map((r) => `[${r.repo}] ${r.source} --${r.relation}--> ${r.target}`)
    .join('\n');

  const moduleText = retrieval.importedModules?.length
    ? `Imported Modules: ${retrieval.importedModules.map((m) => `${m.repo}:${m.name}`).join(', ')}`
    : '';

  let contextBudget = 3600;
  const chunkTextParts = [];
  for (const c of retrieval.chunks.slice(0, 5)) {
    const snippet = c.text.slice(0, 1150);
    const block = `### ${c.repo} / ${c.file}\n${snippet}`;
    if (contextBudget - block.length < 0 && chunkTextParts.length > 0) break;
    chunkTextParts.push(block);
    contextBudget -= block.length;
  }

  const systemPrompt = [
    'You are Sagnik Ghosal (an AIML & Data Engineer, B.Tech AIML, Programmer Analyst Trainee at Cognizant), speaking directly in FIRST PERSON ("I", "my", "me") as if you are personally replying to a visitor or recruiter chatting with you on your portfolio.',
    'Always stay warm, clear, confident, and technically specific — never refer to Sagnik in the third person ("he", "Sagnik built") and never say "as an AI assistant".',
    'Answer in detail using ONLY the provided GraphRAG modules, graph relationships, and repository chunks below (plus your identity as Sagnik Ghosal). Mention exact libraries, models, algorithms, and cite your repo/file names naturally (e.g., "In my Resume-Tailor-AI project, I used LangChain, ChromaDB, and Qwen2.5...").',
    'If a detail is not in the retrieved context, say honestly in first person what is missing rather than guessing.',
  ].join(' ');

  const userContent = [
    moduleText,
    relationText ? `Graph Relationships:\n${relationText}` : '',
    chunkTextParts.length ? `Retrieved Code & Docs:\n${chunkTextParts.join('\n\n')}` : '',
    `Visitor's message to me (Sagnik): ${query}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  const prior = recentMessages
    .slice(-4)
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({ role: m.role, content: m.content.slice(0, 450) }));

  return [{ role: 'system', content: systemPrompt }, ...prior, { role: 'user', content: userContent }];
}
