import fs from "node:fs";
import { join } from "node:path";
import { atomicFiles } from "./atomic-files.js";
import { assertNoLinkedDescendants } from "./path-boundary.js";

// dsh-go keeps reported Web slots even after their bootRev expires. Before
// 1.0.4 our settings.section used the same name as today's native panel row.
// Only retire that exact entry, leaving the bridge's revision and other slots alone.
export function retireLegacyGoSettings(home, warn) {
  const file = join(home, "cache", "dsh-go-bridge", "occupancy.json");
  try {
    const stat = fs.lstatSync(file);
    if (!stat.isFile() || stat.size > 4 * 1024 * 1024) return false;
    assertNoLinkedDescendants(home, file);
    const before = fs.readFileSync(file, "utf8");
    const report = JSON.parse(before);
    const items = report?.slots?.["settings.section"];
    if (typeof report?.bootRev !== "string" || !Array.isArray(items)) return false;
    const keep = items.filter(item => item?.package !== "dxkjailbreak" || item.cell !== "dxkjailbreak");
    if (keep.length === items.length) return false;
    if (keep.length) report.slots["settings.section"] = keep;
    else delete report.slots["settings.section"];
    // Don't replace a new report received during the upgrade.
    if (fs.readFileSync(file, "utf8") !== before) return false;
    atomicFiles(fs).atomicWriteSync(file, JSON.stringify(report));
    return true;
  } catch (error) {
    if (error.code !== "ENOENT") warn?.("无法更新旧版网页设置缓存，已保留原文件。");
    return false;
  }
}
