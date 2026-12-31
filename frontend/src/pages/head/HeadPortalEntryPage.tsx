import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { ErrorBanner, LoadingState } from '../../components/StatusStates';

/**
 * Direct Team Head link (/head/portal/:headId).
 * - Locally (AUTH_REQUIRED=false): opens their assigned team attendance screen immediately!
 * - When deployed (AUTH_REQUIRED=true): opens the common Username + Password login with their name pre-selected.
 */
export function HeadPortalEntryPage() {
  const { headId } = useParams<{ headId: string }>();
  const { authRequired, loading, enterPortal } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;

    if (!headId) {
      navigate(authRequired ? '/login?role=team_head' : '/switch', { replace: true });
      return;
    }

    if (authRequired) {
      navigate(`/login?role=team_head&headId=${encodeURIComponent(headId)}`, { replace: true });
      return;
    }

    let cancelled = false;
    enterPortal('team_head', headId)
      .then(() => {
        if (!cancelled) {
          navigate('/head/dashboard', { replace: true });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to open Team Head portal.');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authRequired, enterPortal, headId, loading, navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F2F3F7] p-6">
      <div className="w-full max-w-md space-y-4">
        {error ? (
          <ErrorBanner message={error} onRetry={() => navigate('/switch', { replace: true })} />
        ) : (
          <LoadingState label={t.loadingData} />
        )}
      </div>
    </div>
  );
}
