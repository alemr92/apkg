use std::collections::{HashMap, HashSet};

/// Detect strongly connected components (cycles) in a directed dependency graph.
pub fn detect_cycles(edges: &[(String, String)]) -> Vec<Vec<String>> {
    let mut adj: HashMap<&str, Vec<&str>> = HashMap::new();
    let mut nodes: HashSet<&str> = HashSet::new();

    for (src, dst) in edges {
        nodes.insert(src.as_str());
        nodes.insert(dst.as_str());
        adj.entry(src.as_str()).or_default().push(dst.as_str());
    }

    let mut index = 0usize;
    let mut indices: HashMap<&str, usize> = HashMap::new();
    let mut lowlink: HashMap<&str, usize> = HashMap::new();
    let mut stack: Vec<&str> = Vec::new();
    let mut on_stack: HashSet<&str> = HashSet::new();
    let mut cycles: Vec<Vec<String>> = Vec::new();

    fn strongconnect<'a>(
        v: &'a str,
        adj: &HashMap<&'a str, Vec<&'a str>>,
        index: &mut usize,
        indices: &mut HashMap<&'a str, usize>,
        lowlink: &mut HashMap<&'a str, usize>,
        stack: &mut Vec<&'a str>,
        on_stack: &mut HashSet<&'a str>,
        cycles: &mut Vec<Vec<String>>,
    ) {
        indices.insert(v, *index);
        lowlink.insert(v, *index);
        *index += 1;
        stack.push(v);
        on_stack.insert(v);

        if let Some(neighbors) = adj.get(v) {
            for &w in neighbors {
                if !indices.contains_key(w) {
                    strongconnect(w, adj, index, indices, lowlink, stack, on_stack, cycles);
                    let lw = lowlink[w];
                    let lv = lowlink[v];
                    if lw < lv {
                        lowlink.insert(v, lw);
                    }
                } else if on_stack.contains(w) {
                    let iw = indices[w];
                    let lv = lowlink[v];
                    if iw < lv {
                        lowlink.insert(v, iw);
                    }
                }
            }
        }

        if lowlink[v] == indices[v] {
            let mut scc = Vec::new();
            while let Some(w) = stack.pop() {
                on_stack.remove(w);
                scc.push(w.to_string());
                if w == v {
                    break;
                }
            }
            if scc.len() > 1 {
                scc.sort();
                cycles.push(scc);
            }
        }
    }

    let mut sorted_nodes: Vec<&str> = nodes.into_iter().collect();
    sorted_nodes.sort_unstable();
    for node in sorted_nodes {
        if !indices.contains_key(node) {
            strongconnect(
                node,
                &adj,
                &mut index,
                &mut indices,
                &mut lowlink,
                &mut stack,
                &mut on_stack,
                &mut cycles,
            );
        }
    }

    cycles
}

#[cfg(feature = "python")]
mod py_bindings {
    use super::*;
    use pyo3::prelude::*;

    #[pyfunction]
    fn detect_cycles_py(edges: Vec<(String, String)>) -> Vec<Vec<String>> {
        detect_cycles(&edges)
    }

    #[pymodule]
    fn apkg_core(m: &Bound<'_, PyModule>) -> PyResult<()> {
        m.add_function(wrap_pyfunction!(detect_cycles_py, m)?)?;
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn detects_two_node_cycle() {
        let edges = vec![
            ("A".to_string(), "B".to_string()),
            ("B".to_string(), "A".to_string()),
            ("B".to_string(), "C".to_string()),
        ];
        let cycles = detect_cycles(&edges);
        assert_eq!(cycles, vec![vec!["A".to_string(), "B".to_string()]]);
    }
}
