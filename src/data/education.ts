import { EducationArticle } from '../types';

export const educationArticles: EducationArticle[] = [
  {
    id: 'edu_zone2',
    title: 'Zone 2 是什么',
    subtitle: '能说短句、但不能唱歌的强度',
    category: 'zone2',
    readTimeMinutes: 2,
    content:
      'Zone 2 是一种稳定、可持续的有氧强度。你会呼吸加深、身体发热，但仍能控制节奏。它的价值在于训练身体更好地使用脂肪供能，并刺激线粒体适应。对 35-55 岁成年人来说，Zone 2 是提升代谢健康和长期心肺能力的底盘。'
  },
  {
    id: 'edu_hiit',
    title: 'HIIT 是什么',
    subtitle: '短时间高强度，随后充分恢复',
    category: 'hiit',
    readTimeMinutes: 2,
    content:
      'HIIT 用短暂冲刺把心肺系统推到高负荷，再用低强度恢复。它不需要每天做，每周 1-2 次就足够有效。HIIT 更像发动机的高转速测试，能帮助提升 VO2 Max 和心脏泵血能力，但必须建立在稳定 Zone 2 基础上。'
  },
  {
    id: 'edu_vo2max',
    title: 'VO2 Max 是什么',
    subtitle: '身体吸收和利用氧气的上限',
    category: 'vo2max',
    readTimeMinutes: 2,
    content:
      'VO2 Max 可以理解为心肺发动机的最大功率。它越高，身体在运动中输送氧气、使用氧气的能力越强。它和体能、代谢健康、长期健康风险都有关系。Cardio Engine 会通过 Zone 2 打底、HIIT 拉高上限。'
  },
  {
    id: 'edu_mito',
    title: '线粒体是什么',
    subtitle: '细胞里的能量工厂',
    category: 'mitochondria',
    readTimeMinutes: 2,
    content:
      '线粒体负责把营养转化为能量。规律 Zone 2 训练会告诉身体：我需要更强的有氧供能系统。于是身体会增加线粒体数量，并提升它们的工作效率。你不需要记住机制，只要完成计划，适应就会发生。'
  }
];
