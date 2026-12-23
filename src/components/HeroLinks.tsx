import { HugeiconsIcon } from '@hugeicons/react';
import { Linkedin02Icon } from '@hugeicons/core-free-icons';
import { GithubIcon } from './icons/github';
import { File01Icon } from './icons/file-01';
import { XIcon } from './icons/x';

type Profile = {
  github: string;
  linkedin: string;
  twitter: string;
};

export function HeroLinks({ profile }: { profile: Profile }) {
  return (
    <div className="hero__links" data-reveal>
      <a className="hero__link" href={profile.twitter} rel="noopener noreferrer" target="_blank">
        <span className="hero__link-bubble" aria-hidden="true">
          <XIcon size={18} />
        </span>
        <span className="hero__link-label">Twitter</span>
      </a>
      <a className="hero__link" href={profile.github} rel="noopener noreferrer" target="_blank">
        <span className="hero__link-bubble" aria-hidden="true">
          <GithubIcon size={18} />
        </span>
        <span className="hero__link-label">GitHub</span>
      </a>
      <a className="hero__link" href={profile.linkedin} rel="noopener noreferrer" target="_blank">
        <span className="hero__link-bubble" aria-hidden="true">
          <HugeiconsIcon icon={Linkedin02Icon} size={18} strokeWidth={1.6} color="currentColor" />
        </span>
        <span className="hero__link-label">LinkedIn</span>
      </a>
      <a className="hero__link" data-resume target="_blank" rel="noopener noreferrer" aria-busy="true" role="link" tabIndex={0}>
        <span className="hero__link-bubble" aria-hidden="true">
          <File01Icon size={18} />
        </span>
        <span className="hero__link-label">Resume</span>
      </a>
    </div>
  );
}
