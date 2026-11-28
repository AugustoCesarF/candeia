import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { EncyclopediaCategory } from '../../data/enciclopedia';

interface CategoryCardProps {
  category: EncyclopediaCategory;
}

export function CategoryCard({ category }: CategoryCardProps) {
  const isSealed = category.status === 'selada';
  const href = category.route || `/enciclopedia/${category.slug}`;

  const content = (
    <motion.div
      whileHover={isSealed ? {} : { scale: 1.02, y: -4 }}
      className={`relative p-6 rounded-lg border transition-all duration-300 group ${
        isSealed
          ? 'border-[#2b1f47]/30 bg-[#130e22]/50 opacity-50 cursor-not-allowed'
          : 'border-[#2b1f47] bg-[#130e22] hover:border-[#8b3df0]/50 hover:shadow-lg hover:shadow-[#8b3df0]/10'
      }`}
    >
      {/* Seal overlay */}
      {isSealed && (
        <div className="absolute inset-0 flex items-center justify-center rounded-lg">
          <div className="text-center">
            <span className="text-3xl">🔒</span>
            <p className="text-xs text-[#c2b8d6]/40 mt-1" style={{ fontFamily: 'Inter, sans-serif' }}>Em breve</p>
          </div>
        </div>
      )}

      <div className={isSealed ? 'blur-[2px]' : ''}>
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">{category.icon}</span>
          <h3 className="text-lg font-semibold text-[#efe6d2]" style={{ fontFamily: 'Cinzel, serif' }}>
            {category.title}
          </h3>
          {category.count && category.count > 0 && (
            <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-[#8b3df0]/20 text-[#b57bff]" style={{ fontFamily: 'Inter, sans-serif' }}>
              {category.count}
            </span>
          )}
        </div>
        <p className="text-sm text-[#c2b8d6]/80" style={{ fontFamily: 'Inter, sans-serif' }}>
          {category.description}
        </p>
      </div>
    </motion.div>
  );

  if (isSealed) {
    return <div title="Em breve">{content}</div>;
  }

  return <Link to={href}>{content}</Link>;
}
