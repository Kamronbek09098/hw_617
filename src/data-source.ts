import 'dotenv/config';
import {DataSource} from "typeorm";

const AppDataSource = new DataSource({
    type: 'postgres',
    url: process.env.DB_URL,
    synchronize: false,
    entities: [
        'dist/features/auth/entities/*.entity.js',
        'dist/features/common/entities/*.entity.js',
    ],
    migrations: ['dist/migrations/*.js']
});

export default AppDataSource;