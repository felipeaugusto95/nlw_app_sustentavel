import { NextFunction, Request, Response } from 'express';
import knex from '../database/connection';

class PointsController{

    async index(req: Request, res: Response){

        const { city, uf, items } = req.query;

        const parsedItems = String(items)
        .split(',')
        .map(item => Number(item.trim()));
        
        const points = await knex('points')
        .join('point_items', 'points.id', '=', 'point_items.point_id')
        .whereIn('point_items.item_id', parsedItems)
        .where('city', String(city))
        .where('uf', String(uf))
        .distinct()
        .select('points.*');

        const serializedPoints = points.map(point => {
            return {
                ...point,
                image_url: `http://192.168.2.100:3333/uploads/${ point.image }`
            }
        });

        return res.json(serializedPoints);
    }        

    async show(req: Request, res: Response){
        const { id } = req.params;

        const point = await knex('points').where('id', id).first();

        if(!point)
            return res.status(400).json({message: 'Point not found'});

        const serializedPoint = {
            ...point,
            image_url: `http://192.168.2.100:3333/uploads/${ point.image }`
        };

        const items = await knex('items')
        .join('point_items', 'items.id', '=', 'point_items.item_id')
        .where('point_items.point_id', id)
        .select('items.title');

        return res.json({point: serializedPoint, items});
    }
    
    async create(req: Request, res: Response, next: NextFunction){
        if (!req.file) {
            return res.status(400).json({ message: 'Image is required' });
        }

        const {
            name,
            email,
            whatsapp,
            latitude,
            longitude,
            city,
            uf,
            items
        } = req.body;

        const point = {
            image: req.file.filename,
            name,
            email,
            whatsapp,
            latitude,
            longitude,
            city,
            uf
        };

        const itemIds = items
            .split(',')
            .map((item: string) => Number(item.trim()));

        let pointId: number;
        try {
            pointId = await knex.transaction(async trx => {
                const [id] = await trx('points').insert(point);
                const pointItems = itemIds.map((itemId: number) => ({
                    item_id: itemId,
                    point_id: id
                }));

                await trx('point_items').insert(pointItems);
                return id;
            });
        } catch (error) {
            return next(error);
        }

        return res.json({
            id: pointId,
            ...point
        });
    }

}

export default PointsController;