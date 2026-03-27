import TriangleGuard from './TriangleGuard';

const SHOW_GUARD = false;

const shapes = [
  { id: 'circle',   symbol: '○', label: 'CIRCLE' },
  { id: 'triangle', symbol: '△', label: 'TRIANGLE' },
  { id: 'star',     symbol: '★', label: 'STAR' },
];

export default function ShapeSelector({ onSelect }) {
  return (
    <div className="fixed inset-0 bg-dark/95 z-50 flex items-center justify-center">
      <div className="flex items-center gap-10">
        <div className="bg-yellow-200 rounded-xl p-8 max-w-sm w-full">
          <h2 className="font-bebas text-4xl text-black mb-1">CHOOSE YOUR SHAPE</h2>
          <p className="font-raj text-gray-700 mb-6">Choose carefully. You cannot change it.</p>
          <div className="flex gap-4 justify-center">
            {shapes.map(s => (
              <button
                key={s.id}
                onClick={() => onSelect(s.id)}
                className="flex flex-col items-center gap-1 bg-dark border-2 border-teal text-white px-5 py-4 rounded-lg hover:border-pink hover:shadow-[0_0_20px_#FF005540] transition-all"
              >
                <span className="text-3xl">{s.symbol}</span>
                <span className="font-bebas text-sm">{s.label}</span>
              </button>
            ))}
          </div>
        </div>
        {SHOW_GUARD && (
          <div className="flex flex-col items-center gap-3">
            <TriangleGuard pose="idle" />
            <div className="bg-dark border border-teal text-teal font-raj text-sm px-4 py-2 rounded-lg">
              Pick wisely. I'll be watching.
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
