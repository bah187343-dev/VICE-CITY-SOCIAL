import Link from "next/link";

type Props = {
  community: {
    id: string;
    name: string;
    description: string | null;
    avatar_url: string | null;
    cover_url: string | null;
    visibility: string;
    membership_type: string;
    membership_price: number;
  };
  memberCount: number;
};

export default function CommunityCard({ community, memberCount }: Props) {
  return (
    <Link href={`/communities/${community.id}`} className="vc-community-card">
      <div className="vc-community-card-cover">
        {community.cover_url ? <img src={community.cover_url} alt="" /> : <div className="vc-community-cover-placeholder"><span>V</span></div>}
      </div>
      <div className="vc-community-card-content">
        <div className="vc-community-card-avatar">
          {community.avatar_url ? <img src={community.avatar_url} alt="" /> : community.name.slice(0, 1)}
        </div>
        <strong className="vc-community-card-title">{community.name}</strong>
        <p className="vc-community-card-description">{community.description}</p>
        <div className="vc-community-card-meta">
          <span>{memberCount} membres</span>
          <span>{community.membership_type === "paid" ? `${community.membership_price} V-Coins` : "Gratuite"}</span>
        </div>
      </div>
    </Link>
  );
}