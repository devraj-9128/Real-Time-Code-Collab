import React, { useState} from "react";
import {v4 as uuidV4} from 'uuid';
import toast from 'react-hot-toast';
import {useNavigate} from 'react-router-dom'; // to redirect
const Home = () => {
    const navigate = useNavigate();

    const [roomId, setRoomId] = useState('');
    const [username, setUsername] = useState('');
    const createNewRoom = (e) => {
        e.preventDefault();
        const id = uuidV4;
        setRoomId(id);
        toast.success('Created a new room');
    };

    const joinRoom = () => {
        if (!roomId || !username){
            toast.error('Room ID & username is required');
            return;
        }
        //else redirect
        navigate(`/editor/${roomId}`, {
            state: {
                username,
            },
        });
    };
    const handleInputEnter = (e) => {
        if(e.code === 'Enter'){
            joinRoom();
        }
    };
  return (
    <div className="homePageWrapper">
      <div className="formWrapper">
        <img
          className="homePageLogo"
          src="Syncodic_logo-removebg-preview.png"
          alt="Syncodic_logo"
        />
        <h4 className="mainLabel">Paste invitation room ID</h4>
        <div className="inputGroup">
          <input type="text" className="inputBox" placeholder="ROOM ID" onChange={(e) => setRoomId(e.target.value)} value={roomId} onKeyUp={handleInputEnter} />
          <input type="text" className="inputBox" placeholder="USERNAME" onChange={(e) => setUsername(e.target.value)} value={username} onKeyUp={handleInputEnter} />
          <button className="btn joinbtn" onClick={joinRoom}>Join</button>
          <span className="createInfo">
            If you don't have an invitaion then create &nbsp;
            <a onClick={createNewRoom} href="" className="createNewId">
              Create ID
            </a>
          </span>
        </div>
      </div>
      <footer>
        <h4>Code in sync. From anywhere.</h4>
      </footer>
    </div>
  );
};

export default Home;
