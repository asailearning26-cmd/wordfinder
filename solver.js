// ------------------------------------------------------------
// WORDFINDER SOLVER
// Finds every dictionary word that can be traced on a grid.
// Works in the browser (window.BoggleSolver) and in Node (module.exports)
// so it can be tested outside the page.
// ------------------------------------------------------------
(function (root) {

  // Build a trie from a list of words. Words must be uppercase A-Z.
  // Each node is an object keyed by letter; node.$ === true marks a word end.
  function buildTrie(words) {
    const trie = {};
    for (const word of words) {
      let node = trie;
      for (let i = 0; i < word.length; i++) {
        const ch = word[i];
        node = node[ch] || (node[ch] = {});
      }
      node.$ = true;
    }
    return trie;
  }

  // Precompute which cells touch which (8 directions) for a square grid.
  function buildNeighbors(size) {
    const neighbors = [];
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const list = [];
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue;
            const nr = r + dr, nc = c + dc;
            if (nr >= 0 && nr < size && nc >= 0 && nc < size) list.push(nr * size + nc);
          }
        }
        neighbors.push(list);
      }
    }
    return neighbors;
  }

  const neighborCache = {};

  // faces: array of die faces in row-major order, e.g. ['A','Qu','T',...]
  // Returns a Map of word -> tile path (array of cell indices) for every word
  // that can be traced, using the first path found for each word.
  // Set wantPaths=false for a faster search that only needs the word list.
  function search(faces, trie, size, minLen, wantPaths) {
    const neighbors = neighborCache[size] || (neighborCache[size] = buildNeighbors(size));
    const upper = faces.map(f => f.toUpperCase());
    const visited = new Array(upper.length).fill(false);
    const found = new Map();
    const stack = [];

    function dfs(index, parentNode, wordSoFar) {
      // A face can hold more than one letter ("QU"), so walk it letter by letter.
      let node = parentNode;
      const face = upper[index];
      for (let i = 0; i < face.length; i++) {
        node = node[face[i]];
        if (!node) return;
      }
      const word = wordSoFar + face;
      stack.push(index);
      if (node.$ && word.length >= minLen && !found.has(word)) {
        found.set(word, wantPaths ? stack.slice() : null);
      }

      visited[index] = true;
      const next = neighbors[index];
      for (let k = 0; k < next.length; k++) {
        const j = next[k];
        if (!visited[j]) dfs(j, node, word);
      }
      visited[index] = false;
      stack.pop();
    }

    for (let i = 0; i < upper.length; i++) dfs(i, trie, '');
    return found;
  }

  // Sorted array of unique uppercase words (length >= minLen).
  function solve(faces, trie, size, minLen) {
    return Array.from(search(faces, trie, size, minLen, false).keys()).sort();
  }

  // Map of word -> path, with words in alphabetical order.
  function solveWithPaths(faces, trie, size, minLen) {
    const found = search(faces, trie, size, minLen, true);
    return new Map(Array.from(found.entries()).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0)));
  }

  const api = { buildTrie, solve, solveWithPaths };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.BoggleSolver = api;

})(typeof window !== 'undefined' ? window : globalThis);
