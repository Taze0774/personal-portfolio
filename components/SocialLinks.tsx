import {
  FacebookIcon,
  GitHubIcon,
  InstagramIcon,
  LinkedInIcon,
} from "@/components/BrandIcons";
import { site } from "@/data/site";

const socials = [
  { label: "Instagram", href: site.socials.instagram, Icon: InstagramIcon },
  { label: "Facebook", href: site.socials.facebook, Icon: FacebookIcon },
  { label: "GitHub", href: site.socials.github, Icon: GitHubIcon },
  { label: "LinkedIn", href: site.socials.linkedin, Icon: LinkedInIcon },
];

export default function SocialLinks({ className }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className ?? ""}`}>
      {socials.map(({ label, href, Icon }) => (
        <a
          key={label}
          aria-label={label}
          title={label}
          href={href}
          target="_blank"
          rel="noreferrer"
          className="flex size-[54px] items-center justify-center rounded-none border border-line bg-surface text-muted transition-all duration-200 motion-safe:hover:-translate-y-0.5 hover:border-accent/60 hover:text-accent hover:shadow-[0_0_20px_rgba(16,185,129,0.25)]"
        >
          <Icon className="size-5" />
        </a>
      ))}
    </div>
  );
}
