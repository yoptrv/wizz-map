import { Icon } from "@/app/components/atoms/Icon";
import { TemporaryHome } from "@/app/components/organisms/TemporaryHome";
import { buildHomeDirectionsUrl } from "@/app/lib/maps-url";

export function HomeAction({ quick = false }: { quick?: boolean }) {
  const homeUrl = buildHomeDirectionsUrl(
    process.env.WIZZMAPS_HOME_LATITUDE,
    process.env.WIZZMAPS_HOME_LONGITUDE,
  );
  const className = quick ? "quick-action" : "nav-item";
  const content = quick ? (
    <><Icon name="home" />Pulang ke rumah</>
  ) : (
    <><span className="rounded-full px-4 py-1"><Icon name="home" className="size-[22px]" /></span>Pulang</>
  );

  return homeUrl ? (
    <a href={homeUrl} target="_blank" rel="noopener noreferrer" className={className}>
      {content}
    </a>
  ) : (
    <TemporaryHome className={className}>{content}</TemporaryHome>
  );
}
