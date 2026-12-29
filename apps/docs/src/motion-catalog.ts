export const motionGroups = [
  {
    key: 'morph',
    title: '轮廓与变形',
    enTitle: 'Contour & morphing',
    items: ['Liquid Morph'],
  },
  {
    key: 'layout',
    title: '容器与形变',
    enTitle: 'Container & sizing',
    items: ['Height Morph'],
  },
] as const;

export const motionCatalog = motionGroups.flatMap((group) => group.items);

type KebabCase<Value extends string> =
  Value extends `${infer Head} ${infer Tail}`
    ? `${Lowercase<Head>}-${KebabCase<Tail>}`
    : Lowercase<Value>;

export type MotionName = (typeof motionCatalog)[number];
export type MotionSlug = KebabCase<MotionName>;

export const zhMotionNames = {
  'Height Morph': '高度形变',
  'Liquid Morph': '液态凝结',
} satisfies Record<MotionName, string>;

export const localizedMotionName = (name: string, locale: 'zh' | 'en') => {
  if (locale === 'en') return name;
  return zhMotionNames[name as MotionName] ?? name;
};

export const motionNavigationName = (name: string, locale: 'zh' | 'en') => {
  if (locale === 'en') return name;

  const localizedName = localizedMotionName(name, locale);
  return localizedName === name ? name : `${name} ${localizedName}`;
};

export const motionSlug = (name: string) => {
  return name.toLowerCase().replace(/ /g, '-') as MotionSlug;
};
