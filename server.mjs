import http from 'node:http';
import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import { pathToFileURL } from 'node:url';

const inventory = [
  { id: 'wp101', from: 'Hyderabad', to: 'Goa', date: '2027-01-15', carrier: 'Waypoint Air', departure: '08:30', arrival: '10:00', fare: 120, seats: 4 },
  { id: 'wp102', from: 'Hyderabad', to: 'Goa', date: '2027-01-15', carrier: 'Coastal Wings', departure: '14:00', arrival: '15:30', fare: 90, seats: 2 },
  { id: 'wp103', from: 'Hyderabad', to: 'Goa', date: '2027-01-15', carrier: 'Horizon Demo', departure: '19:00', arrival: '20:30', fare: 75, seats: 0 },
  { id: 'wp104', from: 'Hyderabad', to: 'Goa', date: '2027-01-16', carrier: 'Waypoint Air', departure: '11:00', arrival: '12:30', fare: 110, seats: 5 },
  { id: 'wp105', from: 'Goa', to: 'Hyderabad', date: '2027-01-18', carrier: 'Coastal Wings', departure: '10:00', arrival: '11:30', fare: 100, seats: 3 },
  { id: 'wp106', from: 'Hyderabad', to: 'Delhi', date: '2027-01-15', carrier: 'Waypoint Air', departure: '09:00', arrival: '11:15', fare: 140, seats: 6 },
];
const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');

export function createServer() {
  const sessions = new Map();
  return http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const send = (status, data) => { res.writeHead(status, {'Content-Type':'application/json'}); res.end(JSON.stringify(data)); };
    if (url.pathname === '/health') return send(200, { status:'ok' });
    if (url.pathname === '/') {res.writeHead(200, {'Content-Type':'text/html; charset=utf-8'}); return res.end(html);}
    if (!url.pathname.startsWith('/api/')) return send(404, {error:'Not found'});
    const cookie = (req.headers.cookie || '').match(/(?:^|;\s*)wp_session=([^;]+)/)?.[1];
    let session = sessions.get(cookie);
    if (!session) {
      const sid = randomUUID();
      session = { flights: structuredClone(inventory), bookings: [] };
      sessions.set(sid, session);
      res.setHeader('Set-Cookie', 'wp_session='+sid+'; Path=/; HttpOnly; SameSite=Lax');
    }
    try {
      if (url.pathname === '/api/flights' && req.method === 'GET') {
        const from = url.searchParams.get('from'), to = url.searchParams.get('to'), date = url.searchParams.get('date');
        const passengers = Number(url.searchParams.get('passengers') || 1);
        if (!from || !to || from === to || !/^\d{4}-\d{2}-\d{2}$/.test(date || '') || !Number.isInteger(passengers) || passengers < 1 || passengers > 6) return send(400, {error:'Choose different cities, a date and 1–6 passengers'});
        let flights = session.flights.filter(f => f.from===from && f.to===to && f.date===date);
        if(url.searchParams.get('available')==='true') flights = flights.filter(f=>f.seats>=passengers);
        if(url.searchParams.get('sort')==='price') flights.sort((a,b)=>a.fare-b.fare);
        return send(200, flights.map(f=>({...f, total:f.fare*passengers, bookable:f.seats>=passengers})));
      }
      if (url.pathname === '/api/bookings' && req.method === 'GET') return send(200, session.bookings);
      if (url.pathname === '/api/bookings' && req.method === 'POST') {
        let raw=''; for await (const chunk of req) { raw += chunk; if(raw.length>12000) return send(413,{error:'Request too large'}); }
        let p; try {p=JSON.parse(raw)} catch {return send(400,{error:'Invalid JSON'});}
        if(!p || typeof p!=='object') return send(400,{error:'Invalid booking'});
        const flight = session.flights.find(f=>f.id===p.flightId);
        if(!flight) return send(404,{error:'Flight not found'});
        if(!Number.isInteger(p.passengers)||p.passengers<1||p.passengers>6) return send(400,{error:'Invalid passenger count'});
        if(typeof p.name!=='string'||!p.name.trim()||typeof p.email!=='string'||!/^\S+@\S+\.\S+$/.test(p.email)) return send(400,{error:'Enter traveler name and valid email'});
        if(flight.seats<p.passengers) return send(409,{error:'Insufficient seats'});
        flight.seats -= p.passengers;
        const booking = { id:'WP-'+randomUUID().slice(0,8).toUpperCase(), flightId:flight.id, route:flight.from+' → '+flight.to, date:flight.date, passengers:p.passengers, name:p.name.trim(), email:p.email, total:flight.fare*p.passengers, status:'Confirmed' };
        session.bookings.push(booking); return send(201,booking);
      }
      const cancel = url.pathname.match(/^\/api\/bookings\/([^/]+)\/cancel$/);
      if(cancel && req.method==='POST'){
        const booking=session.bookings.find(b=>b.id===cancel[1]);
        if(!booking) return send(404,{error:'Booking not found'});
        if(booking.status==='Cancelled') return send(409,{error:'Already cancelled'});
        booking.status='Cancelled'; session.flights.find(f=>f.id===booking.flightId).seats+=booking.passengers;
        return send(200,booking);
      }
      return send(404,{error:'Not found'});
    } catch { return send(500,{error:'Unexpected error'}); }
  });
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) createServer().listen(Number(process.env.PORT||4180),'127.0.0.1',()=>console.log('Waypoint demo listening'));
