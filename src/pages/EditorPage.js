import React, { useState, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import ACTIONS from '../Actions';
import Client from '../components/Client';
import Editor from '../components/Editor';
import { initSocket } from '../Socket';
import { useLocation, useNavigate, Navigate, useParams } from 'react-router-dom';

const EditorPage = () => {
  const socketRef = useRef(null);
  const codeRef = useRef('');
  const location = useLocation();
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [redirect, setRedirect] = useState(false);

  const username = location.state?.username;

  useEffect(() => {
    if (!username) {
      setRedirect(true);
      return;
    }

    const init = async () => {
      try {
        socketRef.current = await initSocket();

        socketRef.current.on('connect_error', handleErrors);
        socketRef.current.on('connect_failed', handleErrors);

        function handleErrors(err) {
          console.error('Socket error:', err);
          toast.error('Socket connection failed. Try again.');
          navigate('/');
        }

        socketRef.current.emit(ACTIONS.JOIN, {
          roomId,
          username,
        });

        socketRef.current.on(ACTIONS.JOINED, ({ clients: incomingClients, username: joinedUsername, socketId }) => {
          if (joinedUsername !== username) {
            toast.success(`${joinedUsername} joined the room.`);
          }

          // Replace old clients list with fresh one (avoid duplication)
          setClients(() => {
            const uniqueClients = Array.from(
              new Map(incomingClients.map(client => [client.socketId, client])).values()
            );
            console.log("✅ Clients updated:", uniqueClients);
            return uniqueClients;
          });

          // Sync code to the newly joined client
          if (socketRef.current.id !== socketId) {
            socketRef.current.emit(ACTIONS.SYNC_CODE, {
              code: codeRef.current,
              socketId,
            });
          }
        });

        socketRef.current.on(ACTIONS.DISCONNECTED, ({ socketId, username: leftUsername }) => {
          toast.success(`${leftUsername} left the room.`);
          setClients((prev) =>
            prev.filter((client) => client.socketId !== socketId)
          );
        });
      } catch (err) {
        console.error('❌ Init error:', err);
        toast.error('Something went wrong!');
        navigate('/');
      }
    };

    init();

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current.off(ACTIONS.JOINED);
        socketRef.current.off(ACTIONS.DISCONNECTED);
      }
    };
  }, [roomId, username, navigate]);

  const copyRoomId = async () => {
    try {
      await navigator.clipboard.writeText(roomId);
      toast.success('Room ID copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy Room ID');
    }
  };

  const leaveRoom = () => {
    navigate('/');
  };

  if (redirect) {
    return <Navigate to="/" />;
  }

  return (
    <div className="mainWrap">
      <div className="aside">
        <div className="asideInner">
          <div className="logo">
            <img className="logoImg" src="/Syncodic_logo-removebg-preview.png" alt="logo" />
          </div>
          <h3>Connected users</h3>
          <div className="clientsList">
            {clients.map((client) => (
              <Client key={client.socketId} username={client.username} />
            ))}
          </div>
        </div>
        <button className="btn copyBtn" onClick={copyRoomId}>
          Copy ROOM ID
        </button>
        <button className="btn leaveBtn" onClick={leaveRoom}>
          Leave
        </button>
      </div>
      <div className="editorWrap">
        <Editor
          socketRef={socketRef}
          roomId={roomId}
          onCodeChange={(code) => {
            codeRef.current = code;
          }}
        />
      </div>
    </div>
  );
};

export default EditorPage;
