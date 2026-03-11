# Neon 图片库（给 diet-plan-generator 用）

目标：让 `/diet-plan-generator` 在生成饮食计划后，直接从 Neon 数据库挑选合适的参考图片（按标签、餐次、份量），输出给患者。

注意：Neon Postgres 本身不适合存放图片文件。推荐把图片放在稳定可访问的位置（医院内网文件服务器、对象存储、图床），Neon 只存 `url + 标签 + 对应份量`。

## 1) 建表（在 Neon SQL Editor 执行一次）

```sql
CREATE TABLE IF NOT EXISTS diet_images (
  image_id TEXT PRIMARY KEY,
  url TEXT NOT NULL,
  meal_slot TEXT NOT NULL CHECK (meal_slot IN ('breakfast','lunch','dinner','snack')),
  portion_weight_g NUMERIC NOT NULL,
  tags TEXT[] NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived')),
  recipe_id TEXT,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_diet_images_meal_slot ON diet_images(meal_slot);
CREATE INDEX IF NOT EXISTS idx_diet_images_tags ON diet_images USING GIN(tags);
CREATE INDEX IF NOT EXISTS idx_diet_images_status ON diet_images(status);
```

## 2) 插入图片（你给每张图一个 image_id）

```sql
INSERT INTO diet_images (image_id, url, meal_slot, portion_weight_g, tags, recipe_id, notes)
VALUES
(
  'IMG-LUNCH-CHICKEN-001-A',
  'https://your-cdn.example.com/diet/IMG-LUNCH-CHICKEN-001-A.jpg',
  'lunch',
  350,
  ARRAY['高蛋白','糖尿病友好','午餐'],
  'RCP-LUNCH-CHICKEN-001',
  '标准午餐份A'
);
```

## 3) 查询示例（Skill 选图用）

按餐次+标签（至少命中一个标签）筛选：

```sql
SELECT image_id, url, portion_weight_g, tags
FROM diet_images
WHERE status='active'
  AND meal_slot='lunch'
  AND tags && ARRAY['高蛋白','糖尿病友好']
ORDER BY ABS(portion_weight_g - 350) ASC
LIMIT 3;
```

## 4) 在 Skill 输出里怎么引用

建议在每餐建议末尾加一行：

- 参考图片：IMG-...（url）

如果没有匹配图片：

- 参考图片：暂缺（请补拍并写入 diet_images）
