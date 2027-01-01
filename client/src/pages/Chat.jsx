import { useCallback, useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Container, Form, Button, ListGroup } from 'react-bootstrap';
import axios from 'axios';
import { io } from 'socket.io-client';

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

    return (
        <Container className="py-4" style={{ maxWidth: 700, minHeight: '60vh' }}>
            <h4>{adId ? 'Chat' : 'My Messages'}</h4>
            {error && <p className="text-danger">{error}</p>}
            {!adId && (
                <ListGroup>
                    {body?.map((c) => (
                        <ListGroup.Item key={c.key} action as={Link} to={`/chat/${c.key}`}>
                            <strong>{c.name}</strong> ({c.ad})<div className="text-muted">{c.text}</div>
                        </ListGroup.Item>
                    ))}
                    {body?.length === 0 && <p>No messages yet.</p>}
                </ListGroup>
            )}
            {adId && (
                <>
                    {body?.messages.map((x) => (
                        <div key={x._id} className={x.From === body.me ? 'text-end' : ''}>
                            <span className={`d-inline-block rounded p-2 mb-2 ${x.From === body.me ? 'bg-success text-white' : 'bg-light text-dark'}`}>{x.Text}</span>
                        </div>
                    ))}
                    <Form onSubmit={send} className="d-flex gap-2">
                        <Form.Control value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder="Type a message" />
                        <Button type="submit" variant="success">Send</Button>
                    </Form>
                </>
            )}
        </Container>
    );
};

export default Chat;
