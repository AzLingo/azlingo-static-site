import Voice from "../Voice"
export default async function Page({params}:{params:Promise<{locale:string}>}){
 return <Voice az={(await params).locale==="az"} page="architecture"/>
}
