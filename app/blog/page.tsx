import Navbar from "@/components/navbar";
import Footer from "@/components/footer";
import Link from "next/link";
import Image from "next/image";
import fs from "fs";
import path from "path";
import matter from "gray-matter";

function getAllPosts() {
  const postsDir = path.join(process.cwd(), "content/posts");
  const files = fs.readdirSync(postsDir).filter((f) => f.endsWith(".mdx"));

  const posts = files.map((file) => {
    const slug = file.replace(".mdx", "");
    const filePath = path.join(postsDir, file);
    const raw = fs.readFileSync(filePath, "utf-8");
    const { data } = matter(raw);

    return {
      slug,
      title: data.title,
      date: data.date,
      category: data.category,
      readTime: data.readTime,
      excerpt: data.excerpt,
      coverImage: data.coverImage,
    };
  });

  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export default function BlogPage() {
  const posts = getAllPosts();

  return (
    <main className="min-h-screen flex flex-col bg-[#f5f3ee]">
      <Navbar />

      <section className="bg-black py-6 text-center">
        <h1 className="text-white font-black text-2xl md:text-4xl mb-2">Explore Blogs With CricCity</h1>
        <p className="text-gray-600 text-sm">Stay ahead of the game with the latest cricket news </p>
      </section>

      <div className="max-w-5xl mx-auto px-6 py-12 flex-1 w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <Link href={`/blog/${post.slug}`} key={post.slug}>
              <div className="bg-white rounded-xl border border-gray-200 hover:border-yellow-400 hover:shadow-md transition-all cursor-pointer h-full flex flex-col">
                {post.coverImage && (
                  <div className="relative w-full h-44 rounded-t-xl overflow-hidden">
                    <Image
                      src={post.coverImage}
                      alt={post.title}
                      fill
                      className="object-cover"
                    />
                  </div>
                )}

                <div className="p-5 flex flex-col flex-1">
                  <span className="text-yellow-600 text-xs font-bold uppercase tracking-widest">
                    {post.category}
                  </span>
                  <h2 className="text-gray-900 font-black text-lg mt-2 mb-2 leading-snug flex-1">
                    {post.title}
                  </h2>
                  <div className="flex gap-3 text-xs text-gray-400 mt-auto">
                    <span>{post.date}</span>
                    <span>·</span>
                    <span>{post.readTime}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <Footer />
    </main>
  );
}