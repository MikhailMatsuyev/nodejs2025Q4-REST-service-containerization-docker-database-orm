import { Injectable, NotFoundException } from '@nestjs/common';
import { IAlbum } from './interfaces/album.interface';
import { CreateAlbumDto, UpdateAlbumDto } from './dto/album.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AlbumService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly selectFields = {
    id: true,
    name: true,
    year: true,
    artistId: true,
  };

  async findAll(): Promise<IAlbum[]> {
    const albums = await this.prisma.album.findMany({
      select: this.selectFields,
      orderBy: {
        createdAt: 'desc',
      },
    });
    return albums;
  }

  async findOne(id: string): Promise<IAlbum> {
    const album = await this.prisma.album.findUnique({
      where: { id },
      select: this.selectFields,
    });

    if (!album) {
      throw new NotFoundException('Album not found');
    }

    return album;
  }

  async create(dto: CreateAlbumDto): Promise<IAlbum> {
    const album = await this.prisma.album.create({
      data: {
        name: dto.name,
        year: dto.year,
        artistId: dto.artistId || null,
      },
      select: this.selectFields,
    });

    return album;
  }

  async update(id: string, dto: UpdateAlbumDto): Promise<IAlbum> {
    const album = await this.prisma.album.findUnique({
      where: { id },
    });

    if (!album) {
      throw new NotFoundException('Album not found');
    }

    const updatedAlbum = await this.prisma.album.update({
      where: { id },
      data: {
        name: dto.name,
        year: dto.year,
        artistId: dto.artistId || null,
      },
      select: this.selectFields,
    });

    return updatedAlbum;
  }

  async remove(id: string): Promise<void> {
    const album = await this.prisma.album.findUnique({
      where: { id },
    });

    if (!album) {
      throw new NotFoundException('Album not found');
    }

    // Каскадное удаление: обнулить albumId в треках
    await this.prisma.track.updateMany({
      where: { albumId: id },
      data: { albumId: null },
    });

    await this.prisma.album.delete({
      where: { id },
    });
  }
}
