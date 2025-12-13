import { Injectable, NotFoundException } from '@nestjs/common';
import { ITrack } from './interfaces/track.interface';
import { CreateTrackDto, UpdateTrackDto } from './dto/track.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TrackService {
  constructor(private readonly prisma: PrismaService) {}

  private readonly selectFields = {
    id: true,
    name: true,
    artistId: true,
    albumId: true,
    duration: true,
  };

  async findAll(): Promise<ITrack[]> {
    const tracks = await this.prisma.track.findMany({
      select: this.selectFields,
      orderBy: {
        createdAt: 'desc',
      },
    });
    return tracks;
  }

  async findOne(id: string): Promise<ITrack> {
    const track = await this.prisma.track.findUnique({
      where: { id },
      select: this.selectFields,
    });

    if (!track) {
      throw new NotFoundException('Track not found');
    }

    return track;
  }

  async create(dto: CreateTrackDto): Promise<ITrack> {
    const track = await this.prisma.track.create({
      data: {
        name: dto.name,
        duration: dto.duration,
        artistId: dto.artistId || null,
        albumId: dto.albumId || null,
      },
      select: this.selectFields,
    });

    return track;
  }

  async update(id: string, dto: UpdateTrackDto): Promise<ITrack> {
    const track = await this.prisma.track.findUnique({
      where: { id },
    });

    if (!track) {
      throw new NotFoundException('Track not found');
    }

    const updatedTrack = await this.prisma.track.update({
      where: { id },
      data: {
        name: dto.name,
        duration: dto.duration,
        artistId: dto.artistId || null,
        albumId: dto.albumId || null,
      },
      select: this.selectFields,
    });

    return updatedTrack;
  }

  async remove(id: string): Promise<void> {
    const track = await this.prisma.track.findUnique({
      where: { id },
    });

    if (!track) {
      throw new NotFoundException('Track not found');
    }

    await this.prisma.track.delete({
      where: { id },
    });
  }
}
