# 食谱图片索引体系（Recipe + Image）

用于把“单食物图片锚点”与“示意图片”稳定绑定，避免图片与份量不一致；营养成分底表单独维护。

## 目录约定

- 食谱库：`data/recipe-catalog.json`
- 图片索引：`data/diet-image-index.json`
- 成分底表：`data/clinic-food-composition-base.json`
- Schema：`data/schemas/*.schema.json`
- 图片目录：`public/diet-images/`
- 校验命令：`npm run validate:diet-assets`

## 1) recipe-catalog.json（单食物图片锚点）

每条记录只代表 1 个单食物的图片锚点，不预设完整个体化食谱。营养成分不放在这里，改为通过 `composition_food_id` 关联 `clinic-food-composition-base.json`。

示例（单条）：

```json
{
  "recipe_id": "RCP-FOOD-CHICKEN-BREAST-COOKED-001",
  "name": "鸡胸肉（熟）",
  "composition_food_id": "FCB-CHICKEN-BREAST-001",
  "meal_slot": "lunch",
  "tags": ["优质蛋白", "鸡肉", "高蛋白"],
  "portion": {
    "raw_weight_g": 100,
    "cooked_weight_g": 80
  },
  "ingredients": [
    { "name": "鸡胸肉", "raw_weight_g": 100, "food_group": "protein" }
  ]
}
```

## 2) diet-image-index.json（图片索引）

每张图必须绑定一个 `recipe_id` 和对应份量 `portion_weight_g`。

示例（单条）：

```json
{
  "image_id": "IMG-FOOD-CHICKEN-BREAST-COOKED-001-A",
  "recipe_id": "RCP-FOOD-CHICKEN-BREAST-COOKED-001",
  "file": "/diet-images/IMG-FOOD-CHICKEN-BREAST-COOKED-001-A.jpg",
  "portion_label": "鸡胸肉示意份A",
  "portion_weight_g": 80,
  "tags": ["优质蛋白", "鸡肉", "午餐"],
  "status": "active",
  "source": "self-shot",
  "verified_at": "2026-03-03",
  "shooting_ref": {
    "plate_diameter_cm": 22,
    "angle": "45deg"
  }
}
```

## 3) clinic-food-composition-base.json（门诊成分底表）

这是从外部食物成分库抽取出来的“每 100g 可食部”数据，供 diet-plan-generator 做营养计算用。

关键字段：

- `food_id`
- `source_file`
- `source_food_code`
- `source_food_name`
- `edible_percent`
- `nutrients_per_100g`

## 4) 你要做的操作

1. 把图片放进 `public/diet-images/`
2. 在 `recipe-catalog.json` 建立单食物锚点（或复用已有 `recipe_id`）
3. 如需营养计算，先在 `clinic-food-composition-base.json` 确认或新增对应 `food_id`
4. 在 `recipe-catalog.json` 里填写 `composition_food_id`
5. 在 `diet-image-index.json` 填写 `image_id` + `recipe_id` + `file`
4. 运行 `npm run validate:diet-assets`

## 5) 重量一致性保障

校验脚本会检查：

- `image.recipe_id` 是否存在于食谱库
- `recipe.composition_food_id` 是否存在于成分底表
- 图片文件是否真实存在
- `portion_weight_g` 与食谱 `cooked_weight_g` 偏差

偏差超过 20% 会给出警告，建议重新拍摄或单独定义新份量版本。

## 6) 建议命名规则

- `food_id`：`FCB-食物英文名-序号`
- `recipe_id`：`RCP-FOOD-食物英文名-序号`
- `image_id`：`IMG-FOOD-食物英文名-序号-份量版本`

例如：

- `FCB-CHICKEN-BREAST-001`
- `RCP-FOOD-CHICKEN-BREAST-COOKED-001`
- `IMG-FOOD-CHICKEN-BREAST-COOKED-001-A`
