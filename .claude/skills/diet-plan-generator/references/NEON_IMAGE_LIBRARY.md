# Neon 图片库接入（推荐）

目标：让 `/diet-plan-generator` 在生成食谱建议后，通过 Neon MCP/SQL 查询 `diet_images` 表，挑选匹配图片并输出给患者。

## 前提

- 已在 Neon 建好 `diet_images` 表并录入图片 URL（见仓库文档 `docs/NEON_DIET_IMAGES.md`）。
- Claude Code 环境已启用 Neon MCP（能执行 SQL 查询）。

## 选图规则（最简单、可迁移）

1. 先确定餐次 `meal_slot`（breakfast/lunch/dinner/snack）。
2. 再确定标签集合（例如：高蛋白、糖尿病友好、软食、低盐）。
3. 查询 `diet_images`：优先 `status='active'`，并按 `ABS(portion_weight_g - 目标份量)` 排序取前 1-3 张。

## 输出规则

- 每个主餐至少给 1 张参考图（若库里有）。
- 输出格式：`image_id + url + 对应份量(g)`。
- 如果查不到：写“暂缺图片，请补拍并写入 diet_images”。

## 安全与一致性

- 图片仅做参考，最终以克重处方为准。
- 不要根据图片大小反推重量。
