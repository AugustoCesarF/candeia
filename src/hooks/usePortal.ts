import { useContext } from 'react';
import { PortalContext } from '../contexts/portalContextDef';

export function usePortal() {
  return useContext(PortalContext);
}
