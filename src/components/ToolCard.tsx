import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface ToolCardProps {
  title: string;
  description: string;
  icon: React.ReactNode;
  to: string;
  bgColor?: string;
}

const ToolCard = ({ title, description, icon, to, bgColor = 'bg-indigo-50' }: ToolCardProps) => {
  return (
    <Link
      to={to}
      className="block group"
    >
      <div className="border border-gray-200 rounded-xl overflow-hidden transition-all hover:shadow-md hover:border-indigo-200">
        <div className={`${bgColor} p-6`}>
          <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center">
            {icon}
          </div>
        </div>
        <div className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
            {title}
          </h3>
          <p className="mt-2 text-sm text-gray-500">
            {description}
          </p>
          <div className="mt-4 flex items-center text-indigo-600 font-medium text-sm">
            Use Tool
            <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </div>
    </Link>
  );
};

export default ToolCard;