import express from "express";
import { adminRoute,protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();
router.get("/",protectRoute,adminRoute, async(req, res)=>{
    try{
        const analyticsData= await getAnalyticsData();
        const  endDate =new Data();
        const startDate=new Date(endDate.getTime()-7*24*60*60*1000);
        const startData=await getDailySalesData(startDate,endDate);
        res.json({
            analyticsData,
            DailySalesData,
        });
        
    }catch(error){
        console.log("Erroe is analytices route", error.message);
        res.status(500).json({message:"server error", error:error.message});
        

    }
})
export default  router;