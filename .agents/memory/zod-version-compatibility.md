---
name: OpenAPI schema compatibility
description: Compatibility constraint for OpenAPI codegen and the workspace Zod runtime.
---

When adding OpenAPI schemas, prefer portable primitives unless the installed Zod version is known to support newer helpers such as `z.int()` or `z.email()`.

**Why:** Orval can generate newer Zod helper calls from `integer` and `format: email`, while this workspace may resolve an older Zod runtime; codegen succeeds but the library typecheck then fails.

**How to apply:** After every OpenAPI change, run codegen and the shared library typecheck before wiring routes or frontend hooks. If generated code targets unavailable helpers, use equivalent portable schema primitives or upgrade the workspace consistently.