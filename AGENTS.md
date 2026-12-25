# Course website project rules
- This is a buildless static educational site; keep relative asset paths and avoid external runtime dependencies.
- Base content is in docs/course.js; depth content is in docs/deepen.js. Keep their 30 lessons aligned by index. Each lesson must have learning goals, fundamentals, deep explanations, a visual flow, concept comparison, worked case, four guided practice steps, a prompt, expected result, recap, terms, quiz answer explanations and references.
- Keep source links reliable. Distinguish illustrative examples from measured results.
- Preserve the ai-lab-progress-v1 localStorage key and migrate fields additively; keep personal notes and existing progress.
- Do not include private notes, credentials or client information in repository files.
- Before delivery, run node --check on all three JavaScript files, node tests/check-curriculum.cjs and node tests/check-render.cjs. Verify the published site when possible.
