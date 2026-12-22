module.exports=(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 res.status(200).json({autoProps:true,enabled:!!process.env.OPENAI_API_KEY,code:!!process.env.ACCESS_CODE})
}
