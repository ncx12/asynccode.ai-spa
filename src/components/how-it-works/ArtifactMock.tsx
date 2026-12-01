import StrokeIcon from '../icons/StrokeIcon';
import type {
  HowArtifact,
  HowDocsArtifact,
  HowLogArtifact,
  HowTicketArtifact,
  HowVerdictArtifact,
} from '../../constants/howItWorks';

export interface ArtifactMockProps {
  readonly artifact: HowArtifact;
}

const ATTACHMENT_ICON = (
  <>
    <rect x={3} y={3} width={18} height={18} rx={2} />
    <circle cx={9} cy={9} r={2} />
    <path d="m21 15-5-5L5 21" />
  </>
);

const CHECK_ICON = <path d="M20 6 9 17l-5-5" />;

function isLogCommand(line: string): boolean {
  return line.startsWith('$');
}

function TicketMock({ artifact }: { readonly artifact: HowTicketArtifact }) {
  return (
    <div className="how-ticket-wrap">
      <dl className="how-ticket">
        <div className="how-mock-block">
          <dt className="how-mock-label">Title</dt>
          <dd className="how-mock-value">{artifact.ticketTitle}</dd>
        </div>
        <div className="how-mock-block">
          <dt className="how-mock-label">Description</dt>
          <dd className="how-mock-value">{artifact.ticketBody}</dd>
        </div>
        <div className="how-mock-block">
          <dt className="how-mock-label">Attachment</dt>
          <dd className="how-mock-value how-mock-attachment">
            <StrokeIcon size={16}>{ATTACHMENT_ICON}</StrokeIcon>
            <code>{artifact.attachment}</code>
          </dd>
        </div>
      </dl>
      <p className="how-ticket-divider">Guardrails</p>
      <dl className="how-ticket">
        {artifact.guardrails.map((guardrail) => (
          <div className="how-mock-block" key={guardrail.label}>
            <dt className="how-mock-label">
              {guardrail.code ? <code>{guardrail.label}</code> : guardrail.label}
            </dt>
            <dd className="how-mock-value">{guardrail.value}</dd>
          </div>
        ))}
        <div className="how-mock-block">
          <dt className="how-mock-label">Status</dt>
          <dd className="how-mock-value">{artifact.status}</dd>
        </div>
      </dl>
    </div>
  );
}

function DocsMock({ artifact }: { readonly artifact: HowDocsArtifact }) {
  return (
    <>
      <div className="how-docs-grid">
        {artifact.documents.map((document) => (
          <div className="how-mock-block" key={document.file}>
            <code>{document.file}</code>
            <ul className="how-mock-lines">
              {document.lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="how-mock-footnote">{artifact.footnote}</p>
    </>
  );
}

function LogMock({ artifact }: { readonly artifact: HowLogArtifact }) {
  return (
    <ul className="how-log">
      {artifact.lines.map((line, index) => (
        <li
          key={`${index}-${line}`}
          className={isLogCommand(line) ? 'how-log-line how-log-line--command' : 'how-log-line'}
        >
          {line}
        </li>
      ))}
    </ul>
  );
}

function VerdictMock({ artifact }: { readonly artifact: HowVerdictArtifact }) {
  return (
    <div className="how-verdict">
      <div className="how-mock-block">
        <p className="how-mock-label">{artifact.reviewer}</p>
        <code className="how-verdict-badge">
          <StrokeIcon size={14}>{CHECK_ICON}</StrokeIcon>
          {artifact.verdict}
        </code>
      </div>
      <ul className="how-mock-lines">
        {artifact.checks.map((check) => (
          <li key={check} className="how-check">
            <StrokeIcon size={16}>{CHECK_ICON}</StrokeIcon>
            <span>{check}</span>
          </li>
        ))}
      </ul>
      <div className="how-mock-block">
        <p className="how-mock-label">Live preview</p>
        <code className="how-preview-url">{artifact.previewUrl}</code>
      </div>
      <span className="how-mock-merge">
        {artifact.mergeLabel}
        <span className="visually-hidden"> (illustration, not an active button)</span>
      </span>
      <p className="how-mock-footnote">{artifact.footnote}</p>
    </div>
  );
}

function assertNever(value: never): never {
  throw new Error(`Unhandled how-it-works artifact: ${JSON.stringify(value)}`);
}

export default function ArtifactMock({ artifact }: ArtifactMockProps) {
  switch (artifact.kind) {
    case 'ticket':
      return <TicketMock artifact={artifact} />;
    case 'docs':
      return <DocsMock artifact={artifact} />;
    case 'log':
      return <LogMock artifact={artifact} />;
    case 'verdict':
      return <VerdictMock artifact={artifact} />;
    default:
      return assertNever(artifact);
  }
}
