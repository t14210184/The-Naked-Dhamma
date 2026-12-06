// R9 production-source generator. Publishing remains blocked during SCOPE_TRANSITION.
// The historical generator remains in the exact pre-migration Git commit.
import { execFileSync } from "node:child_process";
execFileSync(process.execPath,["scripts/verify-content-scope.mjs","--write-r9-entries"],{stdio:"inherit"});
