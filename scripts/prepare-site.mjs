// R9 internal packaging entry; never issue a deployment manifest or
// package archived R8 content under the current candidate identity.
import { execFileSync } from "node:child_process";
const args=process.argv.slice(2);
if(args.length!==1||args[0]!=="--r9-internal")throw Error("R9 SCOPE_TRANSITION: release/candidate packaging is locked. Only --r9-internal is allowed.");
execFileSync(process.execPath,["scripts/verify-content-scope.mjs","--build-integrated"],{stdio:"inherit"});
