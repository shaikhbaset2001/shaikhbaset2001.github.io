import React from 'react';
import {
  Mail,
  Camera,
  Cat,
  Footprints,
  Award as AwardFallbackIcon,
  Code2,
} from 'lucide-react';

interface IconProps {
  name?: string;
  className?: string;
}

export const HugoIcon: React.FC<IconProps> = ({ name = '', className = 'w-5 h-5' }) => {
  switch (name) {
    case 'at-symbol':
      return <Mail className={className} aria-hidden="true" />;

    case 'brands/x':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );

    case 'brands/github':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          />
        </svg>
      );

    case 'brands/linkedin':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
        </svg>
      );

    case 'brands/instagram':
      return (
        <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
          <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
        </svg>
      );

    case 'devicon/python':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M11.9 2C7.8 2 8.1 3.8 8.1 3.8v1.9h4v.6H6.5S3 5.9 3 9.9s2.9 3.9 2.9 3.9h1.7v-2s-.1-2.9 2.8-2.9h4.9s2.7 0 2.7-2.6V4.1S18.4 2 11.9 2zm-2.1 1.3a.8.8 0 1 1 0 1.6.8.8 0 0 1 0-1.6z"
            fill="#3776AB"
          />
          <path
            d="M12.1 22c4.1 0 3.8-1.8 3.8-1.8v-1.9h-4v-.6h5.6S21 18.1 21 14.1s-2.9-3.9-2.9-3.9h-1.7v2s.1 2.9-2.8 2.9H8.7s-2.7 0-2.7 2.6v2.2S5.6 22 12.1 22zm2.1-1.3a.8.8 0 1 1 0-1.6.8.8 0 0 1 0 1.6z"
            fill="#FFD43B"
          />
        </svg>
      );

    case 'devicon/rstudio':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#75AADB" />
          <path
            d="M8.5 7.5h4.2c1.8 0 3 .9 3 2.5 0 1.3-.8 2.1-2 2.4l2.3 4.1h-2.1l-2-3.8H10.4v3.8H8.5V7.5zm1.9 1.6v2.2h2.1c.9 0 1.4-.4 1.4-1.1s-.5-1.1-1.4-1.1h-2.1z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'devicon/pytorch':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M17.3 7.7l-1.5 1.5a5.8 5.8 0 1 1-8.2 0l3.7-3.7V2.5L6.1 7.7a8 8 0 1 0 11.2 0z"
            fill="#EE4C2C"
          />
          <circle cx="15.2" cy="6.2" r="1.3" fill="#EE4C2C" />
        </svg>
      );

    case 'person-simple-walk':
      return <Footprints className={className} aria-hidden="true" />;

    case 'cat':
      return <Cat className={className} aria-hidden="true" />;

    case 'camera':
      return <Camera className={className} aria-hidden="true" />;

    case 'brands/coursera':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#0056D2" />
          <path
            d="M15.4 14.3a4.3 4.3 0 0 1-3.4 1.6 4.4 4.4 0 1 1 0-8.8c1.4 0 2.6.6 3.4 1.6l-1.6 1.3a2.3 2.3 0 0 0-1.8-.9 2.4 2.4 0 1 0 0 4.8c.8 0 1.4-.3 1.8-.9l1.6 1.3z"
            fill="#FFFFFF"
          />
        </svg>
      );

    case 'brands/edx':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#02262B" />
          <text
            x="12"
            y="15.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="9"
            fontWeight="700"
            fontFamily="sans-serif"
          >
            edX
          </text>
        </svg>
      );

    case 'brands/datacamp':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="4" fill="#03EF62" />
          <path d="M7.5 7.5v9l5.5-3.2v3.2l3.5-2V10l-3.5 2V7.5L7.5 10.7z" fill="#05192D" />
        </svg>
      );

    default:
      if (name.startsWith('brands/')) {
        return <AwardFallbackIcon className={className} aria-hidden="true" />;
      }
      return <Code2 className={className} aria-hidden="true" />;
  }
};
