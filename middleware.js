import jwt from 'jsonwebtoken';
export function requireAuth(req,res,next){const token=req.headers.authorization?.replace(/^Bearer /,'');if(!token)return res.status(401).json({error:'Login required'});try{req.user=jwt.verify(token,process.env.JWT_SECRET);next();}catch{return res.status(401).json({error:'Invalid or expired token'});}}
export function safeUser(u){return {id:u.id,name:u.name,username:u.username,bio:u.bio,avatarUrl:u.avatarUrl,createdAt:u.createdAt};}
export async function notify(prisma,userId,actorId,type,message){if(userId&&userId!==actorId)await prisma.notification.create({data:{userId,actorId,type,message}});}

export async function requireAdmin(req,res,next){
 try { const user=await (await import('./server.js')).prisma.user.findUnique({where:{id:req.user.id},select:{isAdmin:true}});
 if(!user?.isAdmin)return res.status(403).json({error:'Admin access required'}); next();
 } catch(e){next(e);}
}
