import { getDataSource } from "@/src/lib/db";
import { User } from "@/src/entities/User";

export const dynamic = "force-dynamic";

async function getUsers() {
  const dataSource = await getDataSource();
  const userRepository = dataSource.getRepository(User);

  // 테스트용 샘플 데이터 삽입 (없으면)
  const count = await userRepository.count();
  if (count === 0) {
    const sampleUsers = [
      { name: "홍길동", email: "hong@example.com" },
      { name: "김철수", email: "kim@example.com" },
      { name: "이영희", email: "lee@example.com" },
    ];

    for (const userData of sampleUsers) {
      const user = userRepository.create(userData);
      await userRepository.save(user);
    }
  }

  return userRepository.find();
}

export default async function DbTestPage() {
  const users = await getUsers();

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <h1 className="text-3xl font-bold mb-6">🗄️ DB 연결 테스트</h1>

      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-2 text-green-400">
          ✅ TypeORM + better-sqlite3 연결 성공!
        </h2>
        <p className="text-gray-400">
          database.sqlite 파일이 프로젝트 루트에 생성되었습니다.
        </p>
      </div>

      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-4">👥 User 목록</h2>
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-700">
              <th className="py-2 px-4">ID</th>
              <th className="py-2 px-4">이름</th>
              <th className="py-2 px-4">이메일</th>
              <th className="py-2 px-4">생성일</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-gray-700">
                <td className="py-2 px-4">{user.id}</td>
                <td className="py-2 px-4">{user.name}</td>
                <td className="py-2 px-4">{user.email}</td>
                <td className="py-2 px-4">
                  {new Date(user.createdAt).toLocaleString("ko-KR")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}



