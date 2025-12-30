'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: React.ReactNode;
  variant?: 'default' | 'glass' | 'gradient' | 'bordered';
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const cardVariants = {
  default: 'bg-slate-900/80 border border-slate-800',
  glass: 'glass-card',
  gradient: 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border border-slate-700',
  bordered: 'bg-slate-900/50 border-2 border-teal-600/30',
};

const paddingSizes = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  hover = true,
  padding = 'md',
  className = '',
  ...props
}) => {
  return (
    <motion.div
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : undefined}
      className={`
        rounded-2xl
        transition-all duration-300
        ${cardVariants[variant]}
        ${paddingSizes[padding]}
        ${hover ? 'hover:shadow-xl hover:shadow-teal-600/10 hover:border-teal-600/50' : ''}
        ${className}
      `}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default Card;


