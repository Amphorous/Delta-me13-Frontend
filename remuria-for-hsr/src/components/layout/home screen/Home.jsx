import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { GrSearch } from "react-icons/gr";
import { FaCircleNotch } from "react-icons/fa";
import { OverlayScrollbarsComponent } from 'overlayscrollbars-react';
import 'overlayscrollbars/overlayscrollbars.css';
import UserStrip from './UserStrip';
import RandomUserStrip from './RandomUserStrip';
import { useSelector } from 'react-redux';
import UserCard from './UserCard';
import { usePlayerSearch } from './usePlayerSearch';
import PhoneHome from '../../phone/PhoneHome';
import { useIsPhone } from '../../useIsPhone';
import FailedUserCard from './FailedUserCard';

function ComputerHome() {

  const { searching: responseWait, error: searchError, clearError, search, random: handleRandomUser } = usePlayerSearch();
  const { register, handleSubmit } = useForm();

  const localUsers = useSelector( state => state.localUsers )
  const focusedUser = useSelector( state => state.focusedUser )

  const testRef = useRef(null);
  const [requiredWidth, setRequiredWidth] = useState(0);

  useEffect(() => {
    const element = testRef.current;
    if (!element) return;
  
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const width = entry.contentRect.width;
        if (width > 0 && Math.abs(requiredWidth - width) > 1) {
          setRequiredWidth(width);
        }
      }
    });
  
    observer.observe(element);
  
    // Set fallback if ResizeObserver fails or takes time
    if (requiredWidth === 0) {
      const fallbackWidth = element.offsetWidth || 600;
      setRequiredWidth(fallbackWidth);
    }
  
    return () => observer.disconnect();
  }, []);
  
  

  function submitHandler({ uid }) {
    search(uid);
  }

  return (
    <div className='flex-1 mx-5 flex justify-around items-center'>

      <div className="flex flex-col searchbar h-[73%] aspect-[4.2/6] max-h-[65vh] min-w-[360px] max-w-[480px] min-h-[480px] shrink-0">
        
        <form onSubmit={handleSubmit(submitHandler)}
          className=' h-[10%] mb-[2%] text-[120%] flex items-center relative justify-end' 
        >
          <input
            id="uid"
            placeholder="Enter UID"
            type="text"
            inputMode="numeric"           
            pattern="\d*"                
            {...register("uid", {
              required: true,
              minLength: {
                value: 9,
                message: "UID must be at least 9 digits"
              },
              validate: value =>
                /^\d+$/.test(value) || "Only numbers allowed"
            })}
            className="border border-[#B2B2B2]/40 bg-gray-800/40 backdrop-blur-md rounded-full
                      w-full py-[3%] px-[5%] text-[#ebebeb] afacad-light focus:outline-none focus:ring-2
                      focus:ring-[var(--accent-ring)] focus:border-transparent transition absolute z-0"
          />


            {(!responseWait) ? <>
              <button type="submit" className='cursor-pointer text-white rounded-full ring-[#E3E3E3] bg-[#B2B2B2]/42 p-[3%] m-2  text-[1rem] z-10
              hover:bg-white hover:text-black transition'>
                <GrSearch />
              </button>
            </>:
            <>
              <button type="button" className='cursor-pointer text-white rounded-full ring-[#ecebeb] bg-[#595959] p-[3%] m-2  text-[1rem] z-10'>
                <div className='animate-spin'>
                  <FaCircleNotch />
                </div>
              </button>
            </>}

        </form>

        <OverlayScrollbarsComponent
          options={{
            scrollbars: {
              autoHide: 'scroll', 
            },
          }}
          className="border border-[#B2B2B2]/40 bg-gray-800/40 backdrop-blur-md rounded-xl sm:rounded-4xl h-[88%] p-[5%]"
        >
          <div className="flex flex-col h-full ">
            {[...localUsers].reverse().map((user, index, arr) => (
              <div className="w-full " key={user.uid}>
                <UserStrip key={user.uid} user={user}/>

                {(!((arr.length - index) === 1)) ?
                <div className=' bg-[#B2B2B2]/40 h-[1px] rounded-4xl w-full'></div> :
                <div className='w-full py-3'></div>}
              </div>

            ))}
            <RandomUserStrip onClick={handleRandomUser} loading={responseWait} />
          </div>
        </OverlayScrollbarsComponent>


      </div>

      {focusedUser?.uid !== "" && localUsers.some(u => u.uid === focusedUser?.uid) && requiredWidth > 0 ? (
        <div className="isolate flex items-center justify-center mx-5 h-full" style={{ width: requiredWidth }}>

          <UserCard uid={focusedUser?.uid} showButtons={true}/>

        </div>
        ) :

          <>
            {(requiredWidth > 0 && searchError)?

            <div className="flex items-center justify-center mx-5 h-full" style={{ width: requiredWidth }}>

              <FailedUserCard onClose={clearError} error={searchError} />

            </div>

          :
            <div className="flex items-center justify-center mx-5" ref={testRef}>
              <div className="items-center flex flex-col">
                <p className="afacad-bold text-9xl text-white truncate">
                  Welcome to
                </p>
                <p className="afacad-bold text-9xl text-white mt-[-1.5rem]">
                  Re<span className='text-[var(--accent-solid)]'>:</span>muria
                </p>
              </div>
            </div>
          }
          </>

        }


    </div>
  )
}

function Home() {
  return useIsPhone() ? <PhoneHome /> : <ComputerHome />;
}

export default Home