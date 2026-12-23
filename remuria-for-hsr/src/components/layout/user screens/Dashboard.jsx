import React, { useState } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router';
import UserLongCard from './UserLongCard';
import PhoneDashboard from '../../phone/PhoneDashboard';
import { useIsPhone } from '../../useIsPhone';

function Dashboard() {

  // The address says which tab is open, so links and the Back button work: /dashboard/<uid>/<tab>
  const [, , uid, tab = 'home'] = useLocation().pathname.split("/");
  const navigate = useNavigate();

  const [refreshKey, setRefreshKey] = useState(0);

  const bumpRefresh = () => setRefreshKey(k => k + 1);

  if (useIsPhone()) return <PhoneDashboard uid={uid} tab={tab} refreshKey={refreshKey} bumpRefresh={bumpRefresh} />;

  return (
    <div className='flex flex-col w-full h-full px-4 pt-3 pb-2 gap-3'>

      <div className='shrink-0'>
        <UserLongCard uid={uid} rightDisplaySelector={tab} setRightDisplaySelector={next => navigate(next)} onRefreshComplete={bumpRefresh} />
      </div>

      <div className='flex-1 min-h-0'>
        <Outlet context={{ refreshKey, bumpRefresh }} />
      </div>

    </div>
  )
}

export default Dashboard