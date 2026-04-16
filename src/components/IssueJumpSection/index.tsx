interface DifficultyLink {
  label: string;
  description: string;
  href: string;
}

interface IssueJumpData {
  heading: string;
  text: string;
  difficulties: DifficultyLink[];
}

interface IssueJumpSectionProps {
  data: IssueJumpData;
}

export default function IssueJumpSection({ data }: IssueJumpSectionProps) {
  return (
    <section id="contribute" className="bg-white anchor">
      <div className="container pt-[40px] pb-[40px] sm:pt-[60px] sm:pb-[100px]">

        {/* OUTER BOX (NEW) */}
        <div className="bg-[#F5F6F7] border border-[#E5E7EB] rounded-3xl p-8 sm:p-10">

          {/* HEADER */}
          <div className="mb-8">
            <h2 className="text-2xl sm:text-4xl mb-3">
              {data.heading}
            </h2>

            <div className="flex items-start gap-3 text-gray-600 text-[16px] max-w-[800px]">
              <span className="text-lg mt-[2px]">↗</span>
              <p>{data.text}</p>
            </div>
          </div>

          {/* CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.difficulties.map((item, i) => (
              <IssueCard key={i} item={item} index={i} />
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}

function IssueCard({ item, index }: { item: any; index: number }) {
  return (
    <a
      href={item.href}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-white rounded-2xl p-6 border border-[#E5E7EB] hover:shadow-sm transition-all duration-200"
    >
      {/* TITLE */}
      <h3 className="text-xl font-medium mb-2 text-gray-900">
        {item.label}
      </h3>

      {/* DESCRIPTION */}
      <p className="text-sm text-gray-600 mb-6 leading-[1.5]">
        {item.description}
      </p>

      {/* PROGRESS BARS */}
      <div className="flex gap-2">
        {Array.from({ length: index + 1 }).map((_, i) => (
          <div
            key={i}
            className="h-2 w-10 rounded-full bg-red"
          />
        ))}
      </div>
    </a>
  );
}