import { business } from "@config/business";

/**
 * California contractor license statement. Licensed: the license number
 * (Bus. & Prof. Code 7030.5). Not licensed: the statement 7027.2 requires.
 * Renders nothing until one of the two is set in config/business.ts.
 */
export function LicenseNotice({ className = "" }: { className?: string }) {
  if (business.license) {
    return (
      <p className={className}>
        {business.license.label} #{business.license.number}
        {business.license.verifyUrl ? (
          <>
            {" "}
            (
            <a href={business.license.verifyUrl} target="_blank" rel="noopener" className="underline">
              verify<span className="sr-only"> this license (opens in a new tab)</span>
            </a>
            )
          </>
        ) : null}
      </p>
    );
  }
  if (business.notLicensedDisclosure) {
    return <p className={className}>{business.name} is not licensed by the California Contractors State License Board.</p>;
  }
  return null;
}
