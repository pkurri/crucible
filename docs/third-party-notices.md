# Third-Party Notices

Material in this repository that was adapted from other projects, with the
licence each one requires us to keep.

## ruvnet/ruflo

Source: [ruvnet/ruflo](https://github.com/ruvnet/ruflo), commit `497369ce8b`,
copied on 2026-12-26. Licence: MIT.

| Crucible file                      | ruflo source file                                               |
| ---------------------------------- | --------------------------------------------------------------- |
| `agents/sparc-specification.md`    | `.claude/agents/sparc/specification.md`                         |
| `agents/sparc-pseudocode.md`       | `.claude/agents/sparc/pseudocode.md`                            |
| `agents/sparc-architecture.md`     | `.claude/agents/sparc/architecture.md`                          |
| `agents/sparc-refinement.md`       | `.claude/agents/sparc/refinement.md`                            |
| `agents/production-validator.md`   | `.claude/agents/testing/production-validator.md`                |
| `agents/goal-planner.md`           | `.claude/agents/goal/goal-planner.md`                           |
| `agents/react-native-developer.md` | `.claude/agents/specialized/mobile/spec-mobile-react-native.md` |
| `agents/ml-developer.md`           | `.claude/agents/data/ml/data-ml-model.md`                       |
| `agents/api-docs.md`               | `.claude/agents/documentation/api-docs/docs-api-openapi.md`     |
| `agents/cicd-engineer.md`          | `.claude/agents/devops/ci-cd/ops-cicd-github.md`                |

Changes made for Crucible:

- Headers rewritten to Crucible's format: new descriptions, `allowed-tools` and
  `model` added.
- Five agents renamed: the four SPARC agents gained a `sparc-` prefix, and
  `mobile-dev` became `react-native-developer`.
- `goal-planner`: the sections on Claude Flow integration and swarm coordination
  were removed, because Crucible does not ship that runtime.
- `cicd-engineer`: the example workflow's Node.js version was changed from 18 to
  the current LTS.
- Markdown reformatted to pass this repository's Prettier and markdownlint
  rules.

ruflo's runtime (its command line, tool server, hooks and memory database) is
not included and has not been reviewed.

### Licence

```text
MIT License

Copyright (c) 2024-2026 ruvnet

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
