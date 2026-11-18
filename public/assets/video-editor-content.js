let articles;
export async function findVideoArticle(articlePath){
 articles??=fetch(new URL('./video-editor-articles.json',import.meta.url)).then(response=>response.json());
 const list=await articles;
 const article=list.find(item=>item.file===articlePath);
 if(!article)return null;
 return {
  id:article.file,path:article.file,title:article.title,description:article.excerpt,
  body:{type:'root',children:article.paragraphs.map(value=>({type:'element',tag:'p',props:{},children:[{type:'text',value}]}))}
 };
}
