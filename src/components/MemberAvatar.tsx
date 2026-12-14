import React, { useState } from 'react';
import { Member } from '../types/skillswap';

interface MemberAvatarProps {
  member?: Member;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MemberAvatarProps['size']>, string> = {
  xs: 'w-6 h-6 text-[10px]',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
};

export const MemberAvatar: React.FC<MemberAvatarProps> = ({
  member,
  size = 'md',
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  if (!member) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} rounded-full bg-[#292B31] text-white font-display font-semibold flex items-center justify-center shrink-0 ${className}`}
      >
        SS
      </div>
    );
  }

  if (member.avatarUrl && !imgError) {
    return (
      <img
        src={member.avatarUrl}
        alt={member.name}
        referrerPolicy="no-referrer"
        onError={() => setImgError(true)}
        className={`${SIZE_CLASSES[size]} rounded-full object-cover border border-white/60 shadow-sm shrink-0 bg-[#D9DADD] ${className}`}
      />
    );
  }

  return (
    <div
      className={`${SIZE_CLASSES[size]} rounded-full bg-gradient-to-br from-[#292B31] to-[#18191D] text-white font-display font-semibold flex items-center justify-center border border-white/25 shadow-sm shrink-0 ${className}`}
      aria-label={member.name}
    >
      {member.initials}
    </div>
  );
};
