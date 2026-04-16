import repoStats from "@/data/repository_stats.json";

interface RepoItem {
  name: string;
  description: string;
  link: string;
}

interface ReposData {
  heading: string;
  text: string;
  repos: RepoItem[];
}

interface ReposGridProps {
  data: ReposData;
}

type RepoStats = Partial<Record<string, { stars: number }>>;

const VISIBLE_COUNT = 3;

export default function ReposGrid({ data }: ReposGridProps) {
  const statsMap = new Map(
    Object.entries(repoStats as RepoStats)
      .filter((entry): entry is [string, { stars: number }] => entry[1] != null)
      .map(([key, val]) => [key, val.stars]),
  );

  const getStars = (name: string): number => statsMap.get(name) ?? 0;

  const sortedRepos = [...data.repos]
    .sort((a, b) => getStars(b.name) - getStars(a.name))
    .slice(0, VISIBLE_COUNT);

  return (
    <div id="repos" className="anchor">
      <div className="bg-[#F5F6F7] rounded-3xl">
        <div className="container pt-[40px] pb-[40px] sm:pt-[60px] sm:pb-[80px]">
          
          {/* Header */}
          <div className="mb-10 sm:mb-12">
            <h2 className="text-2xl mb-2.5 sm:text-4xl sm:mb-5">
              {data.heading}
            </h2>

            <div className="flex items-start gap-3 text-lg text-gray-600 max-w-[800px]">
              <span className="text-xl mt-1">↗</span>
              <p>{data.text}</p>
            </div>
          </div>

          {/* Repo Rows */}
          <div className="flex flex-col gap-4">
            {sortedRepos.map(repo => (
              <RepoRow
                key={repo.name}
                repo={repo}
                stars={getStars(repo.name)}
              />
            ))}
          </div>

          {/* View More */}
          <div className="mt-8 text-center">
            <a
              href="https://github.com/orgs/hiero-ledger/repositories"
              target="_blank"
              rel="noreferrer noopener"
              className="text-red hover:text-red-dark text-lg font-medium underline">
              View More
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function RepoRow({ repo, stars }: { repo: RepoItem; stars: number }) {
  return (
    <div className="flex items-center justify-between bg-white rounded-2xl px-6 py-5 border border-gray-200">

      {/* LEFT: Name */}
      <div className="w-[30%] font-medium text-lg text-gray-800">
        {repo.name}
      </div>

      {/* CENTER: Description */}
      <div className="w-[40%] text-gray-600 text-sm">
        {repo.description}
      </div>

      {/* RIGHT: Stars + Button */}
      <div className="w-[30%] flex items-center justify-end gap-6">

        {/* Stars */}
        <div className="flex items-center gap-2 text-gray-700">
          ❤️ <span>{stars}</span>
        </div>

        {/* Button */}
        <a
          href={repo.link}
          target="_blank"
          rel="noreferrer noopener"
          className="px-4 py-2 rounded-xl border border-red text-red hover:bg-red hover:text-white transition-colors duration-200 text-sm font-medium">
          View Repository ↗
        </a>
      </div>
    </div>
  );
}