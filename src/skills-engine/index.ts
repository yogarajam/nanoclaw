export { applySkill } from './apply.js';
export { clearBackup, createBackup, restoreBackup } from './backup.js';
export {
  BACKUP_DIR,
  BASE_DIR,
  SKILLS_SCHEMA_VERSION,
  CUSTOM_DIR,
  LOCK_FILE,
  NANOCLAW_DIR,
  RESOLUTIONS_DIR,
  STATE_FILE,
} from './constants.js';
export {
  abortCustomize,
  commitCustomize,
  isCustomizeActive,
  startCustomize,
} from './customize.js';
export { executeFileOps } from './file-ops.js';
export { initNanoclawDir } from './init.js';
export { acquireLock, isLocked, releaseLock } from './lock.js';
export {
  checkConflicts,
  checkCoreVersion,
  checkDependencies,
  readManifest,
} from './manifest.js';
export {
  cleanupMergeState,
  isGitRepo,
  mergeFile,
  runRerere,
  setupRerereAdapter,
} from './merge.js';
export { initSkillsSystem, migrateExisting } from './migrate.js';
export {
  findResolutionDir,
  loadResolutions,
  saveResolution,
} from './resolution-cache.js';
export { applyUpdate, previewUpdate } from './update.js';
export {
  compareSemver,
  computeFileHash,
  getAppliedSkills,
  getCustomModifications,
  readState,
  recordCustomModification,
  recordSkillApplication,
  writeState,
} from './state.js';
export {
  areRangesCompatible,
  mergeDockerComposeServices,
  mergeEnvAdditions,
  mergeNpmDependencies,
  runNpmInstall,
} from './structured.js';
export type {
  AppliedSkill,
  ApplyResult,
  CustomModification,
  FileOpsResult,
  FileOperation,
  MergeResult,
  ResolutionMeta,
  SkillManifest,
  SkillState,
  UpdatePreview,
  UpdateResult,
} from './types.js';
