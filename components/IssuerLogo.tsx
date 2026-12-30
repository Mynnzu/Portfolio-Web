import { useId } from "react";
import type { CertificateItem } from "@/lib/data";

type IssuerLogoProps = {
  issuer: CertificateItem["issuer"];
  size?: "sm" | "md";
};

export default function IssuerLogo({ issuer, size = "md" }: IssuerLogoProps) {
  const maskId = useId();
  const dim = size === "sm" ? "h-4 w-4" : "h-6 w-6";

  if (issuer === "Google") {
    return (
      <svg
        viewBox="0 0 24 24"
        className={dim}
        aria-hidden="true"
        fill="none"
      >
        <path
          d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
          fill="#4285F4"
        />
        <path
          d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
          fill="#34A853"
        />
        <path
          d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
          fill="#FBBC05"
        />
        <path
          d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
          fill="#EA4335"
        />
      </svg>
    );
  }

  if (issuer === "IBM") {
    return (
      <svg
        viewBox="0 0 40 20"
        className={size === "sm" ? "h-3.5 w-6" : "h-5 w-8"}
        aria-hidden="true"
        fill="none"
      >
        <defs>
          <mask id={maskId}>
            <rect width="40" height="20" fill="white" />
            <rect y="3.2" width="40" height="1.15" fill="black" />
            <rect y="6.2" width="40" height="1.15" fill="black" />
            <rect y="9.2" width="40" height="1.15" fill="black" />
            <rect y="12.2" width="40" height="1.15" fill="black" />
            <rect y="15.2" width="40" height="1.15" fill="black" />
          </mask>
        </defs>
        <g mask={`url(#${maskId})`}>
          <text
            x="20"
            y="16.2"
            textAnchor="middle"
            fill="#60a5fa"
            fontSize="17"
            fontWeight="800"
            fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
            letterSpacing="0.6"
          >
            IBM
          </text>
        </g>
      </svg>
    );
  }

  if (issuer === "Anthropic") {
    return (
      <svg
        viewBox="0 0 24 24"
        className={dim}
        aria-hidden="true"
        fill="none"
      >
        <path
          d="M13.827 3.52h3.603L24 20.48h-3.603l-6.57-16.96zm-7.258 0h3.767L16.906 20h-3.674l-1.343-3.461H5.017L3.674 20H0L6.569 3.52zm4.132 9.959L8.453 7.687 6.205 13.48h4.496z"
          fill="#f3f1ea"
        />
      </svg>
    );
  }

  // Amazon Web Services (AWS)
  return (
    <svg
      viewBox="0 0 40 24"
      className={size === "sm" ? "h-4 w-6" : "h-6 w-8"}
      aria-hidden="true"
      fill="none"
    >
      <text
        x="20"
        y="12.5"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="12.5"
        fontWeight="700"
        fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
        letterSpacing="0.3"
      >
        aws
      </text>
      <path
        d="M7 16.5C13.5 21 25.5 21 32.5 16.8"
        stroke="#ff9900"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M29.8 15.6L33.4 16.5L31.7 19.7"
        stroke="#ff9900"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
