interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  tag?: string;
}

export default function FeatureCard({ icon, title, description, tag }: FeatureCardProps) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 hover:border-blue-300 hover:shadow-md transition-all duration-200">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0 text-lg">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="font-semibold text-slate-800 text-sm">{title}</h3>
            {tag && (
              <span className="px-1.5 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-700">
                {tag}
              </span>
            )}
          </div>
          <p className="text-slate-500 text-xs leading-relaxed">{description}</p>
        </div>
      </div>
    </div>
  );
}
