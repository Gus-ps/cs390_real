import { Link } from 'react-router-dom';

const AuthLayout = ({ title, subtitle, altLink, altText, children }) => {
  return (
    <div className="page-shell">
      <div className="crest" aria-hidden />
      <div className="panel">
        <header className="panel-header">
          <div>
            <p className="eyebrow">Mythic Ledger</p>
            <h1>{title}</h1>
            <p className="subtitle">{subtitle}</p>
          </div>
          {altLink && (
            <Link className="alt-link" to={altLink}>
              {altText}
            </Link>
          )}
        </header>
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;
