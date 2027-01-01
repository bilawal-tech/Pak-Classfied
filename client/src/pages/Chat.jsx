import { useCallback, useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Container, Form, Button } from 'react-bootstrap';
import axios from 'axios';
import { io } from 'socket.io-client';
import './Chat.css';

const API = 'http://localhost:3300/api/v1/chat';

const Chat = () => {
    const { adId, userId } = useParams();
    const token = useSelector((state) => state.user.token);
    const [data, setData] = useState(null);
    const [text, setText] = useState('');
    const [error, setError] = useState('');
    const url = adId ? `${API}/${adId}/${userId}` : `${API}/inbox`;

    const load = useCallback(async () => {
        try {
            const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
            setData({ url, body: res.data });
            setError('');
        } catch (e) {
            setError(e.response?.data?.message || e.response?.data?.error || e.message);
        }
    }, [url, token]);

    useEffect(() => {
        load();
        const socket = io('http://localhost:3300', { auth: { token } });
        socket.on('new-message', load);
        socket.on('connect', load); // also catches up after a reconnect
        return () => socket.disconnect();
    }, [load, token]);

    const send = async (e) => {
        e.preventDefault();
        if (!text.trim()) return;
        try {
            await axios.post(url, { text }, { headers: { Authorization: `Bearer ${token}` } });
            setText('');
            load();
        } catch (err) {
            setError(err.response?.data?.message || err.message);
        }
    };

    const body = data?.url === url ? data.body : null;
    const box = useRef(null);
    const count = body?.messages?.length;

    // keep the newest message in view
    useEffect(() => {
        if (box.current) box.current.scrollTop = box.current.scrollHeight;
    }, [count]);

    const initial = (name) => (name || '?').charAt(0).toUpperCase();
    const time = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    return (
        <Container className="chat-page">
            <div className="chat-card">
                <div className="chat-header">
                    {adId && <Link to="/inbox" className="chat-back" aria-label="Back">&larr;</Link>}
                    {adId && <div className="chat-avatar">{initial(body?.name)}</div>}
                    <div className="chat-text">
                        <h5>{adId ? body?.name || 'Chat' : 'My Messages'}</h5>
                        {adId && <small>{body?.ad}</small>}
                    </div>
                </div>
                {error && <div className="alert alert-danger m-3">{error}</div>}
                {!adId && (
                    <div className="chat-body">
                        {body?.map((c) => (
                            <Link key={c.key} to={`/chat/${c.key}`} className="chat-row">
                                <div className="chat-avatar">{initial(c.name)}</div>
                                <div className="chat-text">
                                    <strong>{c.name}</strong> <small>• {c.ad}</small>
                                    <div className="chat-preview">{c.text}</div>
                                </div>
                            </Link>
                        ))}
                        {body?.length === 0 && <p className="chat-empty">No messages yet.</p>}
                    </div>
                )}
                {adId && (
                    <>
                        <div className="chat-body" ref={box}>
                            {count === 0 && <p className="chat-empty">Say hello to start the chat.</p>}
                            {body?.messages.map((x) => (
                                <div key={x._id} className={`chat-bubble ${x.From === body.me ? 'mine' : ''}`}>
                                    {x.Text}
                                    <span>{time(x.createdAt)}</span>
                                </div>
                            ))}
                        </div>
                        <Form onSubmit={send} className="chat-input">
                            <Form.Control value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder="Type a message" />
                            <Button type="submit" variant="success" disabled={!text.trim()}>Send</Button>
                        </Form>
                    </>
                )}
            </div>
        </Container>
    );
};

export default Chat;
