import React from 'react';
import {
  BarChart3,
  BrainCircuit,
  Code2,
  Cpu,
  Film,
  Layers,
  LayoutGrid,
  Mic,
  Palette,
  Terminal,
} from 'lucide-react';
import { SkillCategory } from '../types/skillswap';

interface SkillIconProps {
  iconKey: string;
  category: SkillCategory;
  className?: string;
}

export const SkillIcon: React.FC<SkillIconProps> = ({
  iconKey,
  category,
  className = 'w-5 h-5',
}) => {
  switch (iconKey) {
    case 'python':
    case 'code':
      return <Code2 className={className} />;
    case 'java':
    case 'cprog':
      return <Terminal className={className} />;
    case 'uiux':
    case 'figma':
    case 'design':
      return <Layers className={className} />;
    case 'canva':
      return <Palette className={className} />;
    case 'speaking':
      return <Mic className={className} />;
    case 'ml':
    case 'data':
      return <BrainCircuit className={className} />;
    case 'excel':
      return <BarChart3 className={className} />;
    case 'video':
      return <Film className={className} />;
    default:
      if (category === 'Programming') return <Cpu className={className} />;
      if (category === 'Design') return <LayoutGrid className={className} />;
      if (category === 'Data & AI') return <BrainCircuit className={className} />;
      if (category === 'Communication') return <Mic className={className} />;
      return <Film className={className} />;
  }
};
