// R9 packaging entry: candidate finalization shares the existing scope-release gate.
// No production deployment or archived-content packaging is enabled.
import { execFileSync } from "node:child_process";
const args=process.argv.slice(2);
if(args.length===1&&args[0]==="--r9-internal"){
 execFileSync(process.execPath,["scripts/verify-content-scope.mjs","--build-integrated"],{stdio:"inherit"});
}else if(args[0]==="--candidate-preview"&&(args.length===1||(args.length===2&&args[1]==="_site"))){
 execFileSync(process.execPath,["scripts/verify-content-scope.mjs","--candidate-package"],{stdio:"inherit"});
}else{
 throw Error("R9 production packaging is not enabled; use the existing candidate entry only after scope qualification.");
}
