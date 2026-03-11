const fs = require('fs');
const path = require('path');

function readJson(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  return JSON.parse(content);
}

function isFiniteNumber(value) {
  return typeof value === 'number' && Number.isFinite(value);
}

function validateIsoLike(text) {
  return typeof text === 'string' && text.trim().length > 0;
}

function hasOwnProperty(object, key) {
  return Object.prototype.hasOwnProperty.call(object, key);
}

function main() {
  const rootDir = process.cwd();
  const recipePath = path.join(rootDir, 'data', 'recipe-catalog.json');
  const imagePath = path.join(rootDir, 'data', 'diet-image-index.json');
  const compositionPath = path.join(rootDir, 'data', 'clinic-food-composition-base.json');

  const errors = [];
  const warnings = [];

  if (!fs.existsSync(recipePath)) {
    errors.push('缺少 data/recipe-catalog.json');
  }

  if (!fs.existsSync(imagePath)) {
    errors.push('缺少 data/diet-image-index.json');
  }

  if (!fs.existsSync(compositionPath)) {
    warnings.push('缺少 data/clinic-food-composition-base.json，recipe-catalog 无法校验 composition_food_id');
  }

  if (errors.length > 0) {
    console.error('校验失败：');
    errors.forEach((msg) => console.error(`- ${msg}`));
    process.exit(1);
  }

  let recipeCatalog;
  let imageIndex;
  let compositionBase = null;

  try {
    recipeCatalog = readJson(recipePath);
  } catch (error) {
    errors.push(`recipe-catalog.json 不是合法 JSON: ${error.message}`);
  }

  try {
    imageIndex = readJson(imagePath);
  } catch (error) {
    errors.push(`diet-image-index.json 不是合法 JSON: ${error.message}`);
  }

  if (fs.existsSync(compositionPath)) {
    try {
      compositionBase = readJson(compositionPath);
    } catch (error) {
      errors.push(`clinic-food-composition-base.json 不是合法 JSON: ${error.message}`);
    }
  }

  if (errors.length > 0) {
    console.error('校验失败：');
    errors.forEach((msg) => console.error(`- ${msg}`));
    process.exit(1);
  }

  if (!validateIsoLike(recipeCatalog.version)) {
    errors.push('recipe-catalog.version 不能为空');
  }

  if (!validateIsoLike(recipeCatalog.updated_at)) {
    errors.push('recipe-catalog.updated_at 不能为空');
  }

  if (!Array.isArray(recipeCatalog.recipes)) {
    errors.push('recipe-catalog.recipes 必须是数组');
  }

  if (!validateIsoLike(imageIndex.version)) {
    errors.push('diet-image-index.version 不能为空');
  }

  if (!validateIsoLike(imageIndex.updated_at)) {
    errors.push('diet-image-index.updated_at 不能为空');
  }

  if (!Array.isArray(imageIndex.images)) {
    errors.push('diet-image-index.images 必须是数组');
  }

  if (errors.length > 0) {
    console.error('校验失败：');
    errors.forEach((msg) => console.error(`- ${msg}`));
    process.exit(1);
  }

  const recipeIds = new Set();
  const recipesById = new Map();
  const compositionIds = new Set(
    compositionBase && Array.isArray(compositionBase.foods)
      ? compositionBase.foods
          .map((food) => (food && typeof food === 'object' ? food.food_id : null))
          .filter((foodId) => typeof foodId === 'string' && foodId.trim() !== '')
      : []
  );

  recipeCatalog.recipes.forEach((recipe, index) => {
    const prefix = `recipes[${index}]`;

    if (!recipe || typeof recipe !== 'object') {
      errors.push(`${prefix} 必须是对象`);
      return;
    }

    if (typeof recipe.recipe_id !== 'string' || recipe.recipe_id.trim() === '') {
      errors.push(`${prefix}.recipe_id 必填`);
      return;
    }

    if (recipeIds.has(recipe.recipe_id)) {
      errors.push(`recipe_id 重复: ${recipe.recipe_id}`);
    } else {
      recipeIds.add(recipe.recipe_id);
    }

    if (!recipe.portion || typeof recipe.portion !== 'object') {
      errors.push(`${prefix}.portion 必填`);
    } else {
      const cooked = recipe.portion.cooked_weight_g;
      if (!isFiniteNumber(cooked) || cooked <= 0) {
        errors.push(`${prefix}.portion.cooked_weight_g 必须是正数`);
      }
    }

    if (hasOwnProperty(recipe, 'composition_food_id')) {
      if (typeof recipe.composition_food_id !== 'string' || recipe.composition_food_id.trim() === '') {
        errors.push(`${prefix}.composition_food_id 必须是非空字符串`);
      } else if (compositionBase && !compositionIds.has(recipe.composition_food_id)) {
        errors.push(`${prefix}.composition_food_id 未在 clinic-food-composition-base.json 中定义: ${recipe.composition_food_id}`);
      }
    }

    recipesById.set(recipe.recipe_id, recipe);
  });

  const imageIds = new Set();

  imageIndex.images.forEach((image, index) => {
    const prefix = `images[${index}]`;

    if (!image || typeof image !== 'object') {
      errors.push(`${prefix} 必须是对象`);
      return;
    }

    if (typeof image.image_id !== 'string' || image.image_id.trim() === '') {
      errors.push(`${prefix}.image_id 必填`);
      return;
    }

    if (imageIds.has(image.image_id)) {
      errors.push(`image_id 重复: ${image.image_id}`);
    } else {
      imageIds.add(image.image_id);
    }

    if (typeof image.recipe_id !== 'string' || !recipesById.has(image.recipe_id)) {
      errors.push(`${prefix}.recipe_id 无效或未在 recipe-catalog 中定义: ${image.recipe_id}`);
      return;
    }

    if (typeof image.file !== 'string' || !image.file.startsWith('/diet-images/')) {
      errors.push(`${prefix}.file 必须以 /diet-images/ 开头`);
    } else {
      const absoluteImagePath = path.join(rootDir, 'public', image.file.replace(/^\//, ''));
      if (!fs.existsSync(absoluteImagePath)) {
        errors.push(`${prefix}.file 对应图片不存在: ${absoluteImagePath}`);
      }
    }

    if (!isFiniteNumber(image.portion_weight_g) || image.portion_weight_g <= 0) {
      errors.push(`${prefix}.portion_weight_g 必须是正数`);
      return;
    }

    const recipe = recipesById.get(image.recipe_id);
    const recipeCookedWeight = recipe.portion.cooked_weight_g;

    if (isFiniteNumber(recipeCookedWeight) && recipeCookedWeight > 0) {
      const diffRatio = Math.abs(image.portion_weight_g - recipeCookedWeight) / recipeCookedWeight;
      if (diffRatio > 0.2) {
        warnings.push(
          `${prefix} 份量偏差 ${(diffRatio * 100).toFixed(1)}%（image=${image.portion_weight_g}g, recipe=${recipeCookedWeight}g）`
        );
      }
    }

    if (!Array.isArray(image.tags) || image.tags.length === 0) {
      errors.push(`${prefix}.tags 至少包含 1 个标签`);
    }

    if (!['active', 'archived'].includes(image.status)) {
      errors.push(`${prefix}.status 必须是 active 或 archived`);
    }
  });

  if (errors.length > 0) {
    console.error('校验失败：');
    errors.forEach((msg) => console.error(`- ${msg}`));
    if (warnings.length > 0) {
      console.error('\n警告：');
      warnings.forEach((msg) => console.error(`- ${msg}`));
    }
    process.exit(1);
  }

  console.log('校验通过');
  console.log(`- recipes: ${recipeCatalog.recipes.length}`);
  console.log(`- images: ${imageIndex.images.length}`);

  if (warnings.length > 0) {
    console.log('\n警告（建议处理）：');
    warnings.forEach((msg) => console.log(`- ${msg}`));
  }
}

try {
  main();
} catch (error) {
  console.error('执行失败:', error.message);
  process.exit(1);
}
